import "server-only";
import type { SessionUser } from "./session";
import { sql } from "./db";
import { scope } from "./queries";
import type { SkillSource } from "./skillpack";

// Reads for skills (SKILLS_PLAN §7). Export and pages share one loader so a download is exactly what the page shows.

type Row = { id: number; slug: string; title: string; recall: string | null; sections: Record<string, unknown>; meta: Record<string, unknown>; url: string | null };

function toSource(r: Row, files: { path: string; body: string }[]): SkillSource {
  const m = r.meta;
  return {
    name: (m.name as string) ?? r.slug.replace(/^skill-/, ""),
    description: (r.sections.what as string) || r.recall || "",
    core: (r.sections.core as string) || (r.sections.original as string) || "",
    adapters: (r.sections.adapters as string) || null,
    files,
    credit: { author: (m.author as string) ?? null, licence: (m.licence as string) ?? null, repo: (m.collection === "own" ? null : r.url) },
  };
}

const files = (id: number) => sql<{ path: string; body: string }[]>`select path, body from item_files where item_id = ${id} order by path`;

/** A skill this user may see, ready to export. */
export async function skillFor(u: SessionUser, slug: string) {
  const [r] = await sql<Row[]>`select i.id::int, i.slug, i.title, i.recall, i.sections, i.meta, i.url from items i where i.slug = ${slug} and i.kind = 'skill' and ${scope(u)}`;
  return r ? toSource(r, [...(await files(r.id))]) : null;
}

/** A public, unlocked skill (no session): for /toolkit raw files. */
export async function publicSkill(slug: string) {
  const [r] = await sql<Row[]>`select i.id::int, i.slug, i.title, i.recall, i.sections, i.meta, i.url from items i
    where i.slug = ${slug} and i.kind = 'skill' and i.visibility = 'public' and i.locked is null and not i.owner_only and i.missing_at is null`;
  return r ? toSource(r, [...(await files(r.id))]) : null;
}

export async function publicSkillIndex() {
  return sql<{ slug: string; title: string; recall: string | null }[]>`select slug, title, recall from items
    where kind = 'skill' and visibility = 'public' and locked is null and not owner_only and missing_at is null order by title`;
}

export async function skillFileList(id: number) {
  return [...(await sql<{ path: string; bytes: number; body: string }[]>`select path, bytes, left(body, 20000) body from item_files where item_id = ${id} order by path`)];
}
