// npm run library:sync — reads Tools, templates, Instagram reels and the plays content into Postgres. Never writes to sources.
// A source folder that's absent is skipped: its items stay as they are (the database is the record, folders are imports).
// Owner data (pins, notes, ratings, removals, inbox) is never touched.
import "../db/env.ts";
import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import postgres from "postgres";
import {
  FAMILIES,
  TASKS,
  WARN_SLUGS,
  type StageRule,
} from "../../src/content/library/tasks.ts";
import { readKits } from "./kits.ts";
import { combine } from "./combine.ts";
import { candidates, playItems, playLinks } from "./plays.ts";
import { readReels } from "./reels.ts";
import { readSkills } from "./skills.ts";
import { hash, type Item, readAll } from "./sources.ts";

const TOOLS = process.env.TOOLS_DIR ?? `${process.env.HOME}/Desktop/Tools`;
const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {}, max: 4 });

const TEMPLATES =
  process.env.TEMPLATES_DIR ?? `${process.env.HOME}/Desktop/Coding/Development/Template`;
const INSTAGRAM = process.env.INSTAGRAM_DIR ?? `${process.env.HOME}/Desktop/Instagram`;
const toolsOk = existsSync(TOOLS);
const kitsOk = existsSync(TEMPLATES);
const tools = toolsOk ? readAll(TOOLS) : { items: [] as Item[], skipped: [], notes: {} as Record<string, string> };
const kits = kitsOk ? readKits(TEMPLATES) : { items: [] as Item[], notes: [`skipped: ${TEMPLATES} not found`] };
const reels = readReels(INSTAGRAM);
const SKILLS = process.env.SKILLS_DIR ?? `${process.env.HOME}/Desktop/Coding/Skills`;
const skills = readSkills(SKILLS);
const { skipped, notes } = tools;
const all = [...tools.items, ...kits.items, ...reels.items, ...skills.items, ...playItems()];
if (!toolsOk) console.log(`tools: ${TOOLS} not found, keeping the tool cards already in the database`);
if (!reels.ok) console.log(`reels: ${INSTAGRAM}/transcripts not found, keeping existing reels`);
console.log(`skills: ${skills.notes.join("; ")}`);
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
    // skill text is installed as-is elsewhere, so its relative links must stay untouched
    const sections = (i.kind === "skill" ? i.sections : rewriteDeep(i.sections, i.sourcePath)) as Record<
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
  // only sources that were actually read can lose items
  const gone = await tx`update items set missing_at = now() where missing_at is null and not (source_path = any(${present}))
    and ((${toolsOk} and source_path !~ '^(kits|reels|plays|campaigns|skills|skillpacks)/')
      or (${skills.ok} and source_path ~ '^(skills|skillpacks)/')
      or (${kitsOk} and source_path like 'kits/%')
      or (${reels.ok} and source_path like 'reels/%')
      or source_path ~ '^(plays|campaigns)/')
    returning id`;
  (globalThis as { goneCount?: number }).goneCount = gone.length;

  // links
  const syncedIds = items.map((i) => idOf.get(i.sourcePath)!).filter(Boolean);
  await tx`delete from links where from_id = any(${syncedIds})`;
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

  // files each skill ships with (references, scripts, evals): rebuilt for the skills read in this run
  if (skills.ok) {
    const ids = [...skills.files.keys()].map((p) => idOf.get(p)).filter((x): x is number => Boolean(x));
    await tx`delete from item_files where item_id = any(${ids})`;
    const fileRows = [...skills.files.entries()].flatMap(([p, fs]) => (idOf.get(p) ? fs.map((f) => ({ item_id: idOf.get(p)!, path: f.path, body: f.body, bytes: Buffer.byteLength(f.body) })) : []));
    for (let k = 0; k < fileRows.length; k += 200) await tx`insert into item_files ${tx(fileRows.slice(k, k + 200))}`;
  }

  // plays → tools (step/alt + stage), plays → reels (evidence), campaigns → plays; slugs resolved against everything live
  const bySlug = new Map((await tx<{ id: number; slug: string; source_path: string }[]>`select id::int, slug, source_path from items where missing_at is null`).flatMap((r) => [[r.slug, r.id], [r.source_path, r.id]] as const));
  const playRows: { from_id: number; to_id: number; relation: string; stage: string | null }[] = [];
  const gaps: string[] = [];
  const pairSeen = new Set<string>();
  for (const l of playLinks()) {
    const from = idOf.get(`plays/${l.from}`) ?? idOf.get(`campaigns/${l.from}`);
    const to = bySlug.get(l.to) ?? bySlug.get(slugOf.get(`plays/${l.to}`) ?? "");
    if (!from) continue;
    if (!to) { gaps.push(`${l.from} → ${l.to}`); continue; }
    if (pairSeen.has(`${from}-${to}`)) continue;
    pairSeen.add(`${from}-${to}`);
    playRows.push({ from_id: from, to_id: to, relation: l.relation, stage: l.stage });
  }
  // reels → the tool cards they introduced (cards carry source.ref = reel id)
  if (reels.ok)
    await tx`insert into links (from_id, to_id, relation)
      select r.id, t.id, 'introduced' from items r join items t on t.source->>'ref' = r.meta->>'reelId' and t.kind::text <> 'reel'
      where r.kind = 'reel' and r.missing_at is null and t.missing_at is null on conflict do nothing`;
  for (let k = 0; k < playRows.length; k += 500) await tx`insert into links ${tx(playRows.slice(k, k + 500))} on conflict do nothing`;
  (globalThis as { gaps?: string[] }).gaps = gaps;

  // tasks: rebuilt from everything live in the database, so a skipped source keeps its task places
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
  const live = await tx<Row[]>`select id::int, slug, kind::text, subcategory, sections->'path' as path, tags, position
    from items where missing_at is null and kind::text <> all(${["play", "campaign", "reel"]})`;
  for (const t of TASKS) {
    for (const i of live) {
      // slug rules win, so a hand-placed item lands in its named stage
      const stage =
        t.stages.find((s) => s.slug?.includes(i.slug) && matches(s, i)) ??
        t.stages.find((s) => matches(s, i));
      if (stage) taskRows.push({ task: t.slug, stage: stage.name, item_id: i.id, rank: i.position ?? 999 });
    }
  }
  for (let k = 0; k < taskRows.length; k += 500)
    await tx`insert into task_items ${tx(taskRows.slice(k, k + 500))}`;
  (globalThis as { taskRows?: typeof taskRows }).taskRows = taskRows;

  // combination engine: candidates from every live tool; status (promoted/dismissed) is owner data and kept
  const toolRows = await tx<{ slug: string; title: string; kind: string; subcategory: string | null; pricing: string | null; reel: boolean; using: boolean }[]>`
    select i.slug, i.title, i.kind::text, i.subcategory, i.pricing, i.source->>'type' = 'instagram' as reel,
      exists (select 1 from user_item ui join users u on u.id = ui.user_id where ui.item_id = i.id and u.role = 'owner' and ui.flag = 'using') as using
    from items i where i.missing_at is null and i.kind::text = any(${["tool", "repo", "component"]})`;
  const written = new Set(
    (await tx<{ s: string }[]>`select string_agg(t.slug, '+' order by t.slug) s from links l join items t on t.id = l.to_id
      join items p on p.id = l.from_id where p.kind = 'play' and l.relation = 'step' group by p.id`).map((r) => r.s),
  );
  const cands = candidates(toolRows.map((r) => ({ ...r, reelProven: r.reel })), written);
  for (const c of cands)
    await tx`insert into play_candidates (key, template, title, chain, score) values (${c.key}, ${c.template}, ${c.title}, ${tx.json(c.chain as never)}, ${c.score})
      on conflict (key) do update set title = excluded.title, chain = excluded.chain, score = excluded.score, seen_at = now()`;
  await tx`delete from play_candidates where status = 'new' and not (key = any(${cands.map((c) => c.key)}))`;
  (globalThis as { cands?: number }).cands = cands.length;

  // notes
  for (const [key, body] of Object.entries(notes)) {
    await tx`insert into library_notes (key, body) values (${key}, ${body}) on conflict (key) do update set body = excluded.body, updated_at = now()`;
  }

  // owner
  const owner = process.env.LIBRARY_OWNER_EMAIL?.trim().toLowerCase();
  if (owner)
    await tx`insert into users (email, role) values (${owner}, 'owner') on conflict (email) do update set role = 'owner'`;
});

type Row = { id: number; slug: string; kind: string; subcategory: string | null; path: string[] | null; tags: string[]; position: number | null };
function matches(s: StageRule, i: Row): boolean {
  const slug = i.slug;
  if (s.kind && !s.kind.includes(i.kind)) return false;
  if (s.only && !s.only.includes(i.kind)) return false;
  const sub =
    `${i.subcategory ?? ""} ${i.path?.join(" ") ?? ""}`
      .toLowerCase()
      .replace(/_/g, " ");
  const bySub = s.sub?.some((x) => sub.includes(x));
  const bySlug = s.slug?.some(
    (x) => slug === x || slug.startsWith(`${x}-`),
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
  tools_dir: toolsOk ? TOOLS : `${TOOLS} (not found, skipped)`,
  reels: reels.items.length,
  play_gaps: (globalThis as { gaps?: string[] }).gaps ?? [],
  candidates: (globalThis as { cands?: number }).cands ?? 0,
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
const comb = await combine(sql);
await sql.end();

console.log(
  `synced ${items.length} items in ${report.ms} ms — +${added} added, ~${updated} updated, ${report.unchanged} unchanged, ${report.missing} missing, ${removals.size} removed by you`,
);
console.log("kinds:", kinds);
console.log(
  `skipped ${skipped.length} files (templates, indexes, notes, code project); broken links: ${broken.length}`,
);
if (kits.notes.length) console.log("kits:", kits.notes);
console.log(`plays: ${report.play_gaps.length} unresolved tool links · ${report.candidates} candidate plays · ${report.reels} reels`);
if (report.play_gaps.length) console.log("play gaps:", report.play_gaps);
console.log(`combinations: ${comb.outcomes} outcomes · ${comb.paths} paths · ${comb.combos.toExponential(2)} tool combinations · ${comb.c1_orphans.length} orphan tools`);
if (report.thin_tasks.length)
  console.log("thin tasks (< 8 items):", report.thin_tasks);
if (report.empty_stages.length)
  console.log("empty stages:", report.empty_stages);
if (process.argv.includes("--verbose"))
  console.log(JSON.stringify(report, null, 2));
