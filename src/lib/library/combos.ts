import "server-only";
import type { Artifact } from "@/content/library/artifacts";
import { verifySession } from "./dal";
import { sql } from "./db";
import { CARD, scope, type Card } from "./queries";

// Reads for the combinations pages (COMBINATIONS_PLAN §6). Written by scripts/library/combine.ts.

export type Step = { from: Artifact; to: Artifact; tools: string[]; sure: number; skills?: string[] };
export type PathRow = { rank: number; steps: Step[]; polish: { at: Artifact; tools: string[] }[]; combos: number; score: number };
export type OutcomeRow = { key: string; title: string; domain: string; pitch: string; goal: Artifact; position: number; paths: number; combos: number; plays: string[] };
export type Mini = { slug: string; title: string; subcategory: string | null; kind: string };
const json = <T>(v: unknown) => JSON.parse(JSON.stringify(v)) as T;
/** Plain-object copy (dates, bigints → JSON) that keeps the inferred type. */
const plain = <T,>(v: T) => JSON.parse(JSON.stringify(v)) as T;

/** Tools this user may see, by slug: everything in step lists is filtered through it. */
async function visible() {
  const u = await verifySession();
  const rows = await sql<Mini[]>`select i.slug, i.title, i.subcategory, i.kind::text from items i join capabilities c on c.item_id = i.id where ${scope(u)}`;
  return new Map(rows.map((r) => [r.slug, { ...r }]));
}
const keep = (p: PathRow, v: Map<string, Mini>): PathRow => ({
  ...p,
  steps: p.steps.map((s) => {
    const tools = s.tools.filter((t) => v.has(t));
    return { ...s, tools, skills: (s.skills ?? []).filter((t) => v.has(t)), sure: Math.min(s.sure, s.tools.slice(0, s.sure).filter((t) => v.has(t)).length) };
  }),
  polish: p.polish.map((x) => ({ ...x, tools: x.tools.filter((t) => v.has(t)) })),
});

export async function outcomeIndex() {
  const [rows, best, v] = await Promise.all([
    sql<OutcomeRow[]>`select key, title, domain, pitch, goal, position, paths, combos, plays from outcomes order by position`,
    sql<(PathRow & { outcome: string })[]>`select outcome, rank, steps, polish, combos, score from outcome_paths where rank = 0`,
    visible(),
  ]);
  const by = new Map(best.map((b) => [b.outcome, keep(json<PathRow>(b), v)]));
  return json<(OutcomeRow & { best: PathRow | null })[]>(rows.map((r) => ({ ...r, best: by.get(r.key) ?? null })));
}

export async function outcome(key: string) {
  const u = await verifySession();
  const [[o], ps, v] = await Promise.all([
    sql<OutcomeRow[]>`select key, title, domain, pitch, goal, position, paths, combos, plays from outcomes where key = ${key}`,
    sql<PathRow[]>`select rank, steps, polish, combos, score from outcome_paths where outcome = ${key} order by rank`,
    visible(),
  ]);
  if (!o) return null;
  const plays = await sql<Card[]>`select ${CARD} from items i where i.kind = 'play' and i.slug = any(${o.plays}) and ${scope(u)} order by i.position`;
  return json<{ o: OutcomeRow; paths: PathRow[]; plays: Card[]; tools: Record<string, Mini> }>({
    o, paths: ps.map((p) => keep(json<PathRow>(p), v)), plays, tools: Object.fromEntries(v),
  });
}

/** One tool's place in the map: its profile, the outcomes it slots into, and the tools it hands work to / takes work from. */
export async function toolCombos(id: number, slug: string) {
  const [cap] = await sql<{ ins: Artifact[]; outs: Artifact[]; edges: [Artifact, Artifact, string][]; basis: string }[]>`
    select ins, outs, edges, basis from capabilities where item_id = ${id}`;
  if (!cap) return null;
  const v = await visible();
  const slots = await sql<{ key: string; title: string; step: string; rank: number }[]>`
    select distinct on (o.key, s->>'from', s->>'to') o.key, o.title, (s->>'from') || '>' || (s->>'to') as step, p.rank
    from outcome_paths p join outcomes o on o.key = p.outcome, jsonb_array_elements(p.steps) s
    where s->'tools' ? ${slug} order by o.key, s->>'from', s->>'to', p.rank`;
  const real = cap.edges.filter(([a, b]) => a !== b);
  const feeds = await sql<{ via: string; slug: string }[]>`
    select o.via, i.slug from unnest(${cap.outs}::text[]) o(via) join capabilities c on o.via = any(c.ins) join items i on i.id = c.item_id
    where i.id <> ${id} and i.missing_at is null`;
  const fedBy = await sql<{ via: string; slug: string }[]>`
    select o.via, i.slug from unnest(${cap.ins}::text[]) o(via) join capabilities c on o.via = any(c.outs) join items i on i.id = c.item_id
    where i.id <> ${id} and i.missing_at is null`;
  const group = (rows: { via: string; slug: string }[]) => {
    const m = new Map<string, Mini[]>();
    for (const r of rows) if (v.has(r.slug)) m.set(r.via, [...(m.get(r.via) ?? []), v.get(r.slug)!]);
    return [...m.entries()].map(([via, tools]) => ({ via: via as Artifact, n: tools.length, tools: tools.sort((a, b) => a.title.localeCompare(b.title)).slice(0, 8) }));
  };
  return plain({ cap: { ...cap, edges: real, polish: cap.edges.filter(([a, b]) => a === b).map(([a]) => a) }, slots, feeds: group(feeds), fedBy: group(fedBy) });
}

/** Everything the builder needs, small: each visible tool's edges, and each outcome's paths as artifact chains. */
export async function builderData() {
  const u = await verifySession();
  const [tools, ps, os] = await Promise.all([
    sql<(Mini & { edges: [string, string, string][] })[]>`
      select i.slug, i.title, i.subcategory, i.kind::text, c.edges from items i join capabilities c on c.item_id = i.id where ${scope(u)} order by i.title`,
    sql<{ outcome: string; rank: number; chain: string[] }[]>`
      select outcome, rank, (select array_agg(s->>'from' order by n) || array[(p.steps->-1->>'to')] from jsonb_array_elements(p.steps) with ordinality x(s, n)) as chain
      from outcome_paths p order by outcome, rank`,
    sql<Pick<OutcomeRow, "key" | "title" | "domain" | "pitch">[]>`select key, title, domain, pitch from outcomes order by position`,
  ]);
  return plain({ tools: tools.map((t) => ({ ...t, edges: t.edges.map(([a, b]) => `${a}>${b}`), sure: t.edges.filter((e) => e[2] !== "card").map(([a, b]) => `${a}>${b}`) })), paths: ps, outcomes: os });
}

export type Coverage = {
  at: string; tools: number; artifacts: number; outcomes: number; paths: number; combos: number;
  c1_orphans: { slug: string; title: string; subcategory: string | null; why: string }[];
  c2_uncovered: string[]; c3_no_path: string[]; c4_thin_steps: string[];
  c5_process_reels: number; c5_unplayed_reels: string[]; c5_plays: number; c5_upgraded: number;
  c6_basis: { set: number; card: number; shelf: number; none: number };
  c6_inferred?: string[];
  c7_skills?: number;
  c7_unplaced: string[];
  c8_not_independent: string[];
  c9_coupled: number;
  c9_unadapted: string[];
  unknown_plays: string[];
};
export async function coverage() {
  const [r] = await sql<{ at: string; report: Omit<Coverage, "at"> }[]>`select at::text, report from combine_runs order by id desc limit 1`;
  if (!r) return null;
  const reels = await sql<Card[]>`select ${CARD} from items i where i.kind = 'reel' and i.meta->>'reelId' = any(${r.report.c5_unplayed_reels}) order by i.title`;
  return json<{ c: Coverage; reels: Card[] }>({ c: { at: r.at, ...r.report }, reels });
}

/** Artifact graph: how many tools turn each artifact into each other one. */
export async function graphEdges() {
  const u = await verifySession();
  return json<{ a: Artifact; b: Artifact; n: number; tools: string[] }[]>(await sql`
    select e->>0 a, e->>1 b, count(*)::int n, (array_agg(i.title order by i.title))[1:12] tools
    from capabilities c join items i on i.id = c.item_id, jsonb_array_elements(c.edges) e
    where ${scope(u)} and e->>0 <> e->>1 group by 1, 2 order by 3 desc`);
}
