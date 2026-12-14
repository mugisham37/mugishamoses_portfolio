// npm run library:sync — reads ~/Desktop/Tools into Postgres. Never writes to Tools/.
// Owner data (pins, notes, ratings, removals, inbox) is never touched.
import "../db/env.ts";
import { dirname, join, normalize } from "node:path";
import postgres from "postgres";
import {
  FAMILIES,
  TASKS,
  WARN_SLUGS,
  type StageRule,
} from "../../src/content/library/tasks.ts";
import { readKits } from "./kits.ts";
import { hash, type Item, readAll } from "./sources.ts";

const TOOLS = process.env.TOOLS_DIR ?? `${process.env.HOME}/Desktop/Tools`;
const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {}, max: 4 });

const TEMPLATES =
  process.env.TEMPLATES_DIR ?? `${process.env.HOME}/Desktop/Coding/Development/Template`;
const tools = readAll(TOOLS);
const kits = readKits(TEMPLATES);
const { skipped, notes } = tools;
const all = [...tools.items, ...kits.items];
const started = Date.now();

const removals = new Set(
  (
    await sql<{ source_path: string }[]>`select source_path from item_removals`
  ).map((r) => r.source_path),
);
const items = all.filter(
  (i) =>
    !removals.has(i.sourcePath) &&
    !(i.parentPath && removals.has(i.parentPath)),
);

// --- slugs: keep existing ones stable, give new ones unique values
const existing = new Map(
  (
    await sql<
      { source_path: string; slug: string }[]
    >`select source_path, slug from items`
  ).map((r) => [r.source_path, r.slug]),
);
const taken = new Set(existing.values());
const slugOf = new Map<string, string>();
for (const i of items) {
  let s = existing.get(i.sourcePath);
  if (!s) {
    const base = i.slugBase || "item";
    s = base;
    for (let n = 2; taken.has(s); n++) s = `${base}-${n}`;
    taken.add(s);
  }
  slugOf.set(i.sourcePath, s);
}

// --- families + warnings
for (const i of items) {
  if (i.kind !== "tool" && i.kind !== "repo") continue;
  const fam = FAMILIES.find((f) => f.slugs.test(i.slugBase));
  if (fam) i.meta.family = fam.key;
  const w = WARN_SLUGS[i.slugBase];
  if (w && !i.warnings.includes(w)) i.warnings.unshift(w);
}

// --- rewrite relative .md links to /library/t/<slug>; unresolvable ones become plain text
const broken: { from: string; to: string }[] = [];
const fileOf = (p: string) => p.split("#")[0];
const pathToSlug = new Map<string, string>();
for (const i of items)
  if (!i.sourcePath.includes("#") || i.kind === "book")
    pathToSlug.set(fileOf(i.sourcePath), slugOf.get(i.sourcePath)!);
function rewrite(md: string, from: string): string {
  return md.replace(
    /\[([^\]]+)\]\(([^)\s]+\.md)(#[^)]*)?\)/g,
    (all, label: string, target: string) => {
      if (/^https?:/.test(target)) return all;
      const resolved = normalize(
        join(dirname(fileOf(from)), decodeURIComponent(target)),
      );
      const slug = pathToSlug.get(resolved);
      if (slug) return `[${label}](/library/t/${slug})`;
      broken.push({ from, to: resolved });
      return label;
    },
  );
}
function rewriteDeep(v: unknown, from: string): unknown {
  if (typeof v === "string") return rewrite(v, from);
  if (Array.isArray(v)) return v.map((x) => rewriteDeep(x, from));
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, rewriteDeep(x, from)]),
    );
  return v;
}

// --- upsert
let added = 0,
  updated = 0;
const idOf = new Map<string, number>();
await sql.begin(async (tx) => {
  for (const i of items) {
    const sections = rewriteDeep(i.sections, i.sourcePath) as Record<
      string,
      unknown
    >;
    const family = (i.meta.family as string | undefined) ?? null;
    const row = {
      slug: slugOf.get(i.sourcePath)!,
      kind: i.kind,
      title: i.title,
      recall: i.recall,
      grp: i.grp,
      subcategory: i.subcategory,
      source_path: i.sourcePath,
      url: i.url && /^https?:\/\//.test(i.url) ? i.url : null, // "unknown" etc. are not links
      github: i.github,
      industries: i.industries,
      tags: i.tags,
      pricing: i.pricing,
      pricing_detail: i.pricingDetail,
      status: i.status,
      verified_on: i.verifiedOn,
      verified_kind: i.verifiedKind,
      source: i.source,
      sections,
      meta: i.meta,
      warnings: i.warnings,
      family,
      owner_only: i.ownerOnly,
      position: i.position,
      locked: i.locked ?? null,
    };
    const h = hash(JSON.stringify(row));
    const [r] = await tx<{ id: number; inserted: boolean }[]>`
      insert into items ${tx({ ...row, github: row.github ? tx.json(row.github) : null, source: tx.json(row.source), sections: tx.json(sections as never), meta: tx.json(row.meta as never), content_hash: h })}
      on conflict (source_path) do update set
        kind = excluded.kind, title = excluded.title, recall = excluded.recall, grp = excluded.grp, subcategory = excluded.subcategory,
        url = excluded.url, github = excluded.github, industries = excluded.industries, tags = excluded.tags, pricing = excluded.pricing,
        pricing_detail = excluded.pricing_detail, status = excluded.status, verified_on = excluded.verified_on, verified_kind = excluded.verified_kind,
        source = excluded.source, sections = excluded.sections, meta = excluded.meta, warnings = excluded.warnings, family = excluded.family,
        owner_only = excluded.owner_only, position = excluded.position, locked = excluded.locked, content_hash = excluded.content_hash, updated_at = now(), missing_at = null
      where items.content_hash is distinct from excluded.content_hash or items.missing_at is not null
      returning id, (xmax = 0) as inserted`;
    if (r) {
      idOf.set(i.sourcePath, r.id);
      if (r.inserted) added++;
      else updated++;
    }
  }
  // ids for unchanged rows
  const rows = await tx<
    { id: number; source_path: string }[]
  >`select id, source_path from items`;
  for (const r of rows) idOf.set(r.source_path, r.id);

  // locked items can never stay public (visibility itself is owner data)
  await tx`update items set visibility = 'private' where locked is not null and visibility <> 'private'`;

  // parents (platform → learning list)
  for (const i of items)
    if (i.parentPath)
      await tx`update items set parent_id = ${idOf.get(i.parentPath) ?? null} where id = ${idOf.get(i.sourcePath)!}`;

  // files that disappeared
  const present = items.map((i) => i.sourcePath);
  const gone =
    await tx`update items set missing_at = now() where missing_at is null and not (source_path = any(${present})) returning id`;
  (globalThis as { goneCount?: number }).goneCount = gone.length;

  // links
  await tx`delete from links`;
  const linkRows: { from_id: number; to_id: number; relation: string }[] = [];
  const seen = new Set<string>();
  for (const i of items) {
    const from = idOf.get(i.sourcePath)!;
    for (const l of i.links) {
      const slug = pathToSlug.get(normalize(l.path));
      const to = slug
        ? [...slugOf.entries()].find(([, s]) => s === slug)?.[0]
        : undefined;
      const toId = to ? idOf.get(to) : undefined;
      if (!toId || toId === from || seen.has(`${from}-${toId}`)) continue;
      seen.add(`${from}-${toId}`);
      linkRows.push({ from_id: from, to_id: toId, relation: l.relation });
    }
  }
  for (let k = 0; k < linkRows.length; k += 500)
    await tx`insert into links ${tx(linkRows.slice(k, k + 500))}`;

  // tasks
  await tx`delete from task_items`;
  for (const [pos, t] of TASKS.entries()) {
    await tx`insert into tasks (slug, title, accent, position, stages, blurb)
             values (${t.slug}, ${t.title}, ${t.accent}, ${pos + 1}, ${t.stages.map((s) => s.name)}, ${t.blurb})
             on conflict (slug) do update set title = excluded.title, accent = excluded.accent, position = excluded.position, stages = excluded.stages, blurb = excluded.blurb`;
  }
  await tx`delete from tasks where not (slug = any(${TASKS.map((t) => t.slug)}))`;
  const taskRows: {
    task: string;
    stage: string;
    item_id: number;
    rank: number;
  }[] = [];
  for (const t of TASKS) {
    for (const i of items) {
      const slug = slugOf.get(i.sourcePath)!;
      // slug rules win, so a hand-placed item lands in its named stage
      const stage =
        t.stages.find((s) => s.slug?.includes(slug) && matches(s, i)) ??
        t.stages.find((s) => matches(s, i));
      if (stage)
        taskRows.push({
          task: t.slug,
          stage: stage.name,
          item_id: idOf.get(i.sourcePath)!,
          rank: i.position ?? 999,
        });
    }
  }
  for (let k = 0; k < taskRows.length; k += 500)
    await tx`insert into task_items ${tx(taskRows.slice(k, k + 500))}`;
  (globalThis as { taskRows?: typeof taskRows }).taskRows = taskRows;

  // notes
  for (const [key, body] of Object.entries(notes)) {
    await tx`insert into library_notes (key, body) values (${key}, ${body}) on conflict (key) do update set body = excluded.body, updated_at = now()`;
  }

  // owner
  const owner = process.env.LIBRARY_OWNER_EMAIL?.trim().toLowerCase();
  if (owner)
    await tx`insert into users (email, role) values (${owner}, 'owner') on conflict (email) do update set role = 'owner'`;
});

function matches(s: StageRule, i: Item): boolean {
  const slug = slugOf.get(i.sourcePath)!;
  if (s.kind && !s.kind.includes(i.kind)) return false;
  if (s.only && !s.only.includes(i.kind)) return false;
  const sub =
    `${i.subcategory ?? ""} ${(i.sections.path as string[] | undefined)?.join(" ") ?? ""}`
      .toLowerCase()
      .replace(/_/g, " ");
  const bySub = s.sub?.some((x) => sub.includes(x));
  const bySlug = s.slug?.some(
    (x) => slug === x || slug.startsWith(`${x}-`) || i.slugBase === x,
  );
  const byTag = s.tag?.some((x) => i.tags.includes(x));
  if (!s.sub && !s.slug && !s.tag) return Boolean(s.kind);
  return Boolean(bySub || bySlug || byTag);
}

// --- report
const taskRows =
  (globalThis as { taskRows?: { task: string; stage: string }[] }).taskRows ??
  [];
const perTask = Object.fromEntries(
  TASKS.map((t) => [
    t.slug,
    Object.fromEntries(
      t.stages.map((s) => [
        s.name,
        taskRows.filter((r) => r.task === t.slug && r.stage === s.name).length,
      ]),
    ),
  ]),
);
const kinds: Record<string, number> = {};
for (const i of items) kinds[i.kind] = (kinds[i.kind] ?? 0) + 1;
const report = {
  tools_dir: TOOLS,
  templates_dir: TEMPLATES,
  kit_notes: kits.notes,
  ms: Date.now() - started,
  kinds,
  added,
  updated,
  unchanged: items.length - added - updated,
  missing: (globalThis as { goneCount?: number }).goneCount ?? 0,
  removed_by_owner: removals.size,
  skipped,
  broken_links: broken.length,
  broken_sample: broken.slice(0, 20),
  tasks: perTask,
  thin_tasks: Object.entries(perTask)
    .filter(([, st]) => Object.values(st).reduce((a, b) => a + b, 0) < 8)
    .map(([k]) => k),
  empty_stages: Object.entries(perTask).flatMap(([t, st]) =>
    Object.entries(st)
      .filter(([, n]) => n === 0)
      .map(([s]) => `${t} › ${s}`),
  ),
};
await sql`insert into sync_runs (finished_at, report) values (now(), ${sql.json(report as never)})`;
await sql.end();

console.log(
  `synced ${items.length} items in ${report.ms} ms — +${added} added, ~${updated} updated, ${report.unchanged} unchanged, ${report.missing} missing, ${removals.size} removed by you`,
);
console.log("kinds:", kinds);
console.log(
  `skipped ${skipped.length} files (templates, indexes, notes, code project); broken links: ${broken.length}`,
);
if (kits.notes.length) console.log("kits:", kits.notes);
if (report.thin_tasks.length)
  console.log("thin tasks (< 8 items):", report.thin_tasks);
if (report.empty_stages.length)
  console.log("empty stages:", report.empty_stages);
if (process.argv.includes("--verbose"))
  console.log(JSON.stringify(report, null, 2));
