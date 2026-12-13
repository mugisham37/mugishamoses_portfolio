import "server-only";
import { sql } from "./db";
import { scope } from "./queries";
import type { SessionUser } from "./session";

import { GROUP_ORDER, parse, type Hit } from "./pure";
export type { Hit } from "./pure";

export async function search(user: SessionUser, q: string) {
  const f = parse(q);
  const text = f.words.join(" ");
  const terms = f.words.map((w) => w.replace(/[^\p{L}\p{N}]+/gu, "")).filter(Boolean);
  const prefix = terms.map((t) => `${t}:*`).join(" & ");
  const tsq = prefix ? sql`(to_tsquery('english', ${prefix}) || to_tsquery('simple', ${prefix}))` : null;

  const where = sql`${scope(user)}
    ${f.kinds.length ? sql`and i.kind::text = any(${f.kinds})` : sql``}
    ${f.pricing.length ? sql`and i.pricing = any(${f.pricing})` : sql``}
    ${f.tags.length ? sql`and i.tags && ${f.tags}` : sql``}
    ${tsq ? sql`and (i.search @@ ${tsq} or similarity(i.title, ${text}) > 0.3 or word_similarity(${text}, i.title) > 0.5)` : sql``}`;

  const rows = await sql<(Hit & { n: number; score: number })[]>`
    with m as (
      select i.id::int, i.slug, i.kind::text, i.title, i.recall, i.grp, i.url, i.pricing,
        (lower(i.title) = lower(${text}))::int * 4
          + (i.title ilike ${text + "%"})::int * 2
          + ${tsq ? sql`ts_rank(i.search, ${tsq})` : sql`0`}
          + similarity(i.title, ${text})
          + (select count(*) from unnest(${terms}::text[]) t where (i.title || ' ' || coalesce(i.recall, '')) ilike '%' || left(t, 5) || '%') * .6
          -- terms early in the recall sentence are what the item is *for*
          + coalesce((select avg(greatest(0, 1 - strpos(lower(i.recall), left(t, 5))::float / 120)) from unnest(${terms}::text[]) t
              where strpos(lower(i.recall), left(t, 5)) > 0), 0) * .8
          + coalesce((ui.pinned)::int * .5 + ui.rating * .15, 0)
          + case when i.verified_on > now() - interval '120 days' then .1 else 0 end as score
      from items i left join user_item ui on ui.item_id = i.id and ui.user_id = ${user.id}
      where ${where}
    ), r as (select *, row_number() over (partition by kind order by score desc, title) rn, count(*) over (partition by kind)::int n from m)
    select id, slug, kind, title, recall, grp, url, pricing, n, score,
      exists (select 1 from images im where im.item_id = r.id and im.failed is null) as has_image from r where rn <= 5 order by score desc limit 60`;

  const tasks = text
    ? await sql<{ slug: string; title: string; blurb: string | null }[]>`
        select slug, title, blurb from tasks where similarity(title, ${text}) > 0.3 or title ilike ${"%" + text + "%"}
        order by similarity(title, ${text}) desc limit 3`
    : [];

  const groups = new Map<string, { kind: string; total: number; hits: Hit[] }>();
  if (tasks.length)
    groups.set("task", { kind: "task", total: tasks.length, hits: tasks.map((t, i) => ({ id: -1 - i, slug: t.slug, kind: "task", title: t.title, recall: t.blurb, grp: null, url: null, pricing: null })) });
  const best: Record<string, number> = { task: Infinity };
  for (const { n, score, ...h } of rows) {
    best[h.kind] = Math.max(best[h.kind] ?? 0, score);
    const g = groups.get(h.kind) ?? { kind: h.kind, total: n, hits: [] };
    g.hits.push(h);
    groups.set(h.kind, g);
  }
  const ordered = [...groups.values()].sort((a, b) => best[b.kind] - best[a.kind] || GROUP_ORDER.indexOf(a.kind) - GROUP_ORDER.indexOf(b.kind));

  let didYouMean: string | null = null;
  if (!ordered.length && text) {
    const [d] = await sql<{ title: string }[]>`select i.title from items i where ${scope(user)}
      order by similarity(i.title, ${text}) desc limit 1`;
    didYouMean = d?.title ?? null;
  }
  return { groups: ordered, didYouMean };
}
