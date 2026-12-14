import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { visibleKinds, verifySession } from "./dal";
import { sql } from "./db";
import type { SessionUser } from "./session";

/** The narrow shape every card / row gets. Never whole rows to the client. */
export type Card = {
  id: number;
  slug: string;
  kind: string;
  title: string;
  recall: string | null;
  grp: string | null;
  subcategory: string | null;
  pricing: string | null;
  status: string | null;
  verified_on: string | null;
  stars: string | null;
  warn: boolean;
  has_image: boolean;
  meta: Record<string, unknown>;
};

export const CARD = sql`
  i.id::int, i.slug, i.kind::text, i.title, i.recall, i.grp, i.subcategory, i.pricing, i.status,
  i.verified_on::text, i.github->>'stars' as stars, coalesce(array_length(i.warnings, 1), 0) > 0 as warn,
  exists (select 1 from images im where im.item_id = i.id and im.failed is null) as has_image,
  i.meta`;

/** SQL guard for what a user may see. Owners: everything live. Guests: their kinds, never owner_only. */
export function scope(u: SessionUser) {
  const kinds = visibleKinds(u);
  return kinds
    ? sql`i.missing_at is null and not i.owner_only and i.kind::text = any(${kinds})`
    : sql`i.missing_at is null`;
}

// ---------- item detail (shared data cached; per-user data never cached)

export type Detail = Card & {
  url: string | null;
  github: Record<string, string> | null;
  industries: string[];
  tags: string[];
  pricing_detail: string | null;
  verified_kind: string | null;
  source: Record<string, string>;
  sections: Record<string, unknown>;
  warnings: string[];
  family: string | null;
  parent_id: number | null;
  owner_only: boolean;
  source_path: string;
  updated_at: string;
  visibility: "private" | "public";
  locked: string | null;
};

async function itemBySlug(slug: string) {
  "use cache";
  cacheTag("library");
  // shortcut: CLI sync can't call updateTag, so cached items live ≤ minutes; add a revalidate webhook if that lag matters.
  cacheLife("minutes");
  const [row] = await sql<Detail[]>`
    select ${CARD}, i.url, i.github, i.industries, i.tags, i.pricing_detail, i.verified_kind, i.source,
      i.sections, i.warnings, i.family, i.parent_id::int, i.owner_only, i.source_path, i.updated_at::text, i.visibility, i.locked,
      i.missing_at is not null as gone
    from items i where i.slug = ${slug}`;
  if (!row || (row as Detail & { gone: boolean }).gone) return null;
  const [related, mentions, family, children, tasks, parent, next] =
    await Promise.all([
      sql<
        (Card & { relation: string })[]
      >`select ${CARD}, l.relation from links l join items i on i.id = l.to_id
      where l.from_id = ${row.id} and i.missing_at is null order by l.relation, i.title limit 24`,
      sql<Card[]>`select ${CARD} from links l join items i on i.id = l.from_id
      where l.to_id = ${row.id} and i.missing_at is null order by i.title limit 12`,
      row.family
        ? sql<
            Card[]
          >`select ${CARD} from items i where i.family = ${row.family} and i.id <> ${row.id} and i.missing_at is null order by i.title`
        : Promise.resolve([] as Card[]),
      sql<
        Card[]
      >`select ${CARD} from items i where i.parent_id = ${row.id} and i.missing_at is null order by i.position nulls last, i.title`,
      sql<{ slug: string; title: string; stage: string; accent: string }[]>`
      select t.slug, t.title, ti.stage, t.accent from task_items ti join tasks t on t.slug = ti.task where ti.item_id = ${row.id} order by t.position`,
      row.parent_id
        ? sql<Card[]>`select ${CARD} from items i where i.id = ${row.parent_id}`
        : Promise.resolve([] as Card[]),
      sql<
        Card[]
      >`select ${CARD} from items i where i.subcategory is not distinct from ${row.subcategory} and i.kind = ${row.kind}
      and i.title > ${row.title} and i.missing_at is null order by i.title limit 1`,
    ]);
  // plain JSON: postgres RowLists don't belong in the cache
  return JSON.parse(
    JSON.stringify({ item: row, related, mentions, family, children, tasks, parent: parent[0] ?? null, next: next[0] ?? null }),
  ) as {
    item: Detail;
    related: (Card & { relation: string })[];
    mentions: Card[];
    family: Card[];
    children: Card[];
    tasks: { slug: string; title: string; stage: string; accent: string }[];
    parent: Card | null;
    next: Card | null;
  };
}

export async function getItem(slug: string) {
  const user = await verifySession();
  const d = await itemBySlug(slug);
  if (!d) return null;
  const kinds = visibleKinds(user);
  const ok = (c: Card & { owner_only?: boolean }) =>
    !kinds || kinds.includes(c.kind);
  if (kinds && (d.item.owner_only || !ok(d.item))) return null;
  return {
    ...d,
    related: d.related.filter(ok),
    mentions: d.mentions.filter(ok),
    family: d.family.filter(ok),
    children: d.children.filter(ok),
    next: d.next && ok(d.next) ? d.next : null,
    user,
  };
}

export type Mine = {
  pinned: boolean;
  rating: number | null;
  flag: "try" | "using" | "dropped" | null;
  note: string | null;
  used_count: number;
  last_used: string | null;
  read_status: "want" | "reading" | "read" | null;
  watched: boolean | null;
  applied_on: string | null;
};

export async function mine(itemId: number): Promise<Mine | null> {
  const u = await verifySession();
  const [r] = await sql<Mine[]>`
    select pinned, rating, flag, note, used_count, last_used::text, read_status, watched, applied_on::text
    from user_item where user_id = ${u.id} and item_id = ${itemId}`;
  await sql`insert into user_item (user_id, item_id, opened_at) values (${u.id}, ${itemId}, now())
    on conflict (user_id, item_id) do update set opened_at = now()`;
  return r ?? null;
}

// ---------- collections

export async function itemsByKind(kind: string, limit = 400) {
  const u = await verifySession();
  return sql<
    Card[]
  >`select ${CARD} from items i where ${scope(u)} and i.kind::text = ${kind}
    order by i.position nulls last, i.title limit ${limit}`;
}

export async function counts() {
  const u = await verifySession();
  const rows = await sql<{ kind: string; grp: string | null; n: number }[]>`
    select i.kind::text, i.grp, count(*)::int n from items i where ${scope(u)} group by 1, 2`;
  const byKind: Record<string, number> = {};
  const byGroup: Record<string, number> = {};
  for (const r of rows) {
    byKind[r.kind] = (byKind[r.kind] ?? 0) + r.n;
    if (r.grp && ["tool", "repo", "learning_list"].includes(r.kind))
      byGroup[r.grp] = (byGroup[r.grp] ?? 0) + r.n;
  }
  return { byKind, byGroup, total: rows.reduce((a, r) => a + r.n, 0) };
}

export async function lastSync() {
  const [r] = await sql<
    { at: string | null }[]
  >`select max(finished_at)::text at from sync_runs`;
  return r?.at ?? null;
}

export type WithMine = Card & { url: string | null; used_count: number | null; read_status: string | null; watched: boolean | null; applied_on: string | null; position: number | null };

/** Items of some kinds + this user's state on each. */
export async function collection(kinds: string[]) {
  const u = await verifySession();
  const rows = await sql<WithMine[]>`
    select ${CARD}, i.url, i.position, ui.used_count, ui.read_status, ui.watched, ui.applied_on::text
    from items i left join user_item ui on ui.item_id = i.id and ui.user_id = ${u.id}
    where ${scope(u)} and i.kind::text = any(${kinds})
    order by i.position nulls last, i.title`;
  return { user: u, rows: JSON.parse(JSON.stringify(rows)) as WithMine[] };
}

export async function libraryNote(key: string) {
  const [r] = await sql<{ body: string }[]>`select body from library_notes where key = ${key}`;
  return r?.body ?? null;
}

// ---------- kits

export type Part = Card & { visibility: "private" | "public"; locked: string | null };

/** A kit's components (owner view: with visibility + lock). */
export async function kitParts(kitId: number) {
  const u = await verifySession();
  const rows = await sql<Part[]>`
    select ${CARD}, i.visibility, i.locked from links l join items i on i.id = l.from_id
    where l.to_id = ${kitId} and l.relation = 'part_of' and ${scope(u)}
    order by i.position nulls last, i.title`;
  return JSON.parse(JSON.stringify(rows)) as Part[];
}
