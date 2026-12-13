import "server-only";
import { sql } from "./db";
import { CARD, scope, type Card } from "./queries";
import type { SessionUser } from "./session";

const plain = <T,>(x: T) => JSON.parse(JSON.stringify(x)) as T;

export type TaskTile = { slug: string; title: string; accent: string; position: number; blurb: string | null; n: number; thumbs: { id: number; has_image: boolean; title: string; grp: string | null }[] };

export async function tasksWithThumbs(u: SessionUser) {
  const rows = await sql<TaskTile[]>`
    select t.slug, t.title, t.accent, t.position, t.blurb,
      (select count(*)::int from task_items ti join items i on i.id = ti.item_id where ti.task = t.slug and ${scope(u)}) n,
      coalesce((select json_agg(x) from (
        select i.id::int, i.title, i.grp, true as has_image from task_items ti join items i on i.id = ti.item_id
        join images im on im.item_id = i.id and im.failed is null
        where ti.task = t.slug and ${scope(u)} order by ti.rank, i.title limit 3) x), '[]') thumbs
    from tasks t order by t.position`;
  return plain(rows).filter((t) => t.n > 0);
}

export async function homeData(u: SessionUser, seed: string) {
  const owner = u.role === "owner";
  const [pinned, rediscover, recent, attention, kinds] = await Promise.all([
    sql<Card[]>`select ${CARD} from user_item ui join items i on i.id = ui.item_id
      where ui.user_id = ${u.id} and ui.pinned and ${scope(u)} order by ui.updated_at desc limit 10`,
    // saved, never opened: toolkit items this user never opened, stable-shuffled by seed
    sql<Card[]>`select ${CARD} from items i left join user_item ui on ui.item_id = i.id and ui.user_id = ${u.id}
      where ${scope(u)} and i.kind::text = any(${["tool", "repo"]}) and ui.opened_at is null
      order by md5(i.id::text || ${seed}) limit 6`,
    sql<(Card & { url: string | null })[]>`select ${CARD}, i.url from items i where ${scope(u)} and i.kind::text = any(${["tool", "repo", "book", "prompt", "guide"]})
      order by i.created_at desc, i.verified_on desc nulls last, i.id desc limit 6`,
    owner ? attentionRows(8) : Promise.resolve([]),
    sql<{ kind: string; n: number }[]>`select i.kind::text, count(*)::int n from items i where ${scope(u)} group by 1`,
  ]);
  return plain({ pinned, rediscover, recent, attention, kinds: Object.fromEntries(kinds.map((k) => [k.kind, k.n])) as Record<string, number> });
}

export type Attention = { id: number; slug: string; title: string; reason: string; tone: "grey" | "amber" | "red" };

/** Owner housekeeping: broken images, stale verification, warnings, missing URLs, unknown pricing. */
export async function attentionRows(limit = 500) {
  const rows = await sql<Attention[]>`
    select * from (
      select i.id::int, i.slug, i.title, 'image fetch failed' reason, 'grey' tone, 1 o from items i join images im on im.item_id = i.id
        where im.failed is not null and i.missing_at is null and i.kind::text = any(${["tool", "repo", "learning_list"]})
      union all
      select i.id::int, i.slug, i.title, 'marked avoid', 'red', 0 from items i where coalesce(array_length(i.warnings, 1), 0) > 0 and i.missing_at is null
      union all
      select i.id::int, i.slug, i.title, 'verified ' || (extract(day from now() - i.verified_on)::int / 30) || ' months ago', 'amber', 2 from items i
        where i.verified_on < now() - interval '180 days' and i.missing_at is null
      union all
      select i.id::int, i.slug, i.title, 'URL unknown', 'grey', 3 from items i where i.url is null and i.missing_at is null and i.kind::text = any(${["tool", "repo"]})
      union all
      select i.id::int, i.slug, i.title, 'pricing unknown', 'grey', 4 from items i where (i.pricing is null or i.pricing = 'unknown') and i.missing_at is null and i.kind::text = any(${["tool", "repo"]})
      union all
      select i.id::int, i.slug, i.title, 'file missing from Tools', 'red', 0 from items i where i.missing_at is not null
        and not exists (select 1 from item_removals r where r.source_path = i.source_path)
    ) x order by o, title limit ${limit}`;
  return plain(rows);
}
