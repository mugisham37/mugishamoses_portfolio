import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_KINDS } from "@/content/library/groups";
import { sql } from "./db";

/** The only door from the public site into the Library: explicit columns, public + unlocked + live only.
 *  Never joins user_item, so notes, ratings and flags can't leak. */
export type PublicItem = {
  id: number;
  slug: string;
  kind: string;
  title: string;
  recall: string | null;
  grp: string | null;
  subcategory: string | null;
  url: string | null;
  tags: string[];
  has_image: boolean;
  info: Record<string, unknown>;
};

const COLS = sql`
  i.id::int, i.slug, i.kind::text, i.title, i.recall, i.grp, i.subcategory, i.tags,
  case when i.kind::text in ('kit', 'component') then coalesce(i.meta->>'publicGalleryUrl', null) else i.url end as url,
  exists (select 1 from images im where im.item_id = i.id and im.failed is null) as has_image,
  jsonb_strip_nulls(jsonb_build_object(
    'kit', i.meta->'kit', 'layer', i.meta->'layer', 'stack', i.meta->'stack', 'licence', i.meta->'licence',
    'credit', i.meta->'credit', 'install', i.meta->'publicInstall', 'themeInstall', i.meta->'publicThemeInstall',
    'repoUrl', i.meta->'repoUrl', 'deps', i.meta->'deps', 'count', i.meta->'count')) as info`;
const PUBLIC = sql`i.visibility = 'public' and i.locked is null and i.missing_at is null and not i.owner_only and i.kind::text = any(${PUBLIC_KINDS})`;

export async function publicItems(): Promise<PublicItem[]> {
  "use cache";
  cacheTag("toolkit");
  cacheLife("minutes");
  try {
    const rows = await sql<PublicItem[]>`select ${COLS} from items i where ${PUBLIC} order by i.kind, i.position nulls last, i.title`;
    return JSON.parse(JSON.stringify(rows));
  } catch {
    return []; // no database (e.g. static build): the toolkit simply doesn't exist
  }
}

export async function publicItem(slug: string): Promise<PublicItem | null> {
  return (await publicItems()).find((i) => i.slug === slug) ?? null;
}
