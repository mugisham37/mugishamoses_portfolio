// The combinations engine (COMBINATIONS_PLAN §3): capability profiles → artifact graph → every path to every outcome,
// each step filled with every tool that can do it, plus the C1–C6 coverage report. Pure functions first, DB runner last.
import { ARTIFACTS, capOf, type Artifact, type Cap, type Source } from "../../src/content/library/artifacts.ts";
import { OUTCOMES, type OutcomeDef } from "../../src/content/library/outcomes.ts";
import { REEL_THEMES } from "../../src/content/library/plays.ts";

export type Tool = { id: number; slug: string; title: string; kind: string; subcategory: string | null; text: string; score: number };
/** tools: everyone who can do the step, best first; sure: how many of the first are hand-set or shelf matches (the rest matched on card keywords). */
export type Step = { from: Artifact; to: Artifact; tools: string[]; sure: number; skills: string[] };
export type Path = { steps: Step[]; polish: { at: Artifact; tools: string[] }[]; combos: number; score: number };

export const MAX_STEPS = 6;
export const KEEP = 12;
export const DETOUR = 2;

export function graph(tools: Tool[]) {
  const caps = new Map<number, Cap>(tools.map((t) => [t.id, capOf(t)]));
  const byEdge = new Map<string, Tool[]>();
  const src = new Map<string, Source>();
  for (const t of tools)
    for (const [a, b, s] of caps.get(t.id)!.edges) {
      byEdge.set(`${a}>${b}`, [...(byEdge.get(`${a}>${b}`) ?? []), t]);
      src.set(`${t.id}:${a}>${b}`, s);
    }
  // hand-set first, then shelf, then keyword matches; within each, higher tool score first
  const rank = (t: Tool, k: string) => ({ set: 0, shelf: 1, card: 2 })[src.get(`${t.id}:${k}`)!];
  for (const [k, v] of byEdge) v.sort((x, y) => rank(x, k) - rank(y, k) || y.score - x.score || x.slug.localeCompare(y.slug));
  const next = new Map<Artifact, Artifact[]>();
  for (const k of byEdge.keys()) {
    const [a, b] = k.split(">") as [Artifact, Artifact];
    if (a !== b) next.set(a, [...(next.get(a) ?? []), b]);
  }
  return { caps, byEdge, next, src };
}

/** Shortest number of steps from each artifact to `goal` (reverse BFS), for pruning the search. */
function distTo(goal: Artifact, next: Map<Artifact, Artifact[]>) {
  const prev = new Map<Artifact, Artifact[]>();
  for (const [a, bs] of next) for (const b of bs) prev.set(b, [...(prev.get(b) ?? []), a]);
  const d = new Map<Artifact, number>([[goal, 0]]);
  const q: Artifact[] = [goal];
  while (q.length) {
    const b = q.shift()!;
    for (const a of prev.get(b) ?? []) if (!d.has(a)) {
      d.set(a, d.get(b)! + 1);
      q.push(a);
    }
  }
  return d;
}

/** Every simple path from a start to the goal that passes all `via` artifacts, up to DETOUR steps longer than the shortest one (capped at MAX_STEPS). */
export function paths(o: Pick<OutcomeDef, "from" | "goal" | "via">, g: ReturnType<typeof graph>) {
  const d = distTo(o.goal, g.next);
  const via = o.via ?? [];
  const found: Path[] = [];
  const usedEdges = new Set<string>();
  let total = 0, combos = 0;
  const slot = (a: Artifact, b: Artifact) => g.byEdge.get(`${a}>${b}`)!;
  let limit = MAX_STEPS;
  const walk = (at: Artifact, trail: Artifact[]) => {
    if (at === o.goal) {
      if (!via.every((v) => trail.includes(v))) return;
      const steps = trail.slice(1).map((b, i) => {
        const ts = slot(trail[i], b);
        // skills are a second way to do a step ("with an agent"), listed apart so tool counts stay honest
        const tools = ts.filter((t) => t.kind !== "skill");
        return { from: trail[i], to: b, tools: tools.map((t) => t.slug), sure: tools.filter((t) => g.src.get(`${t.id}:${trail[i]}>${b}`) !== "card").length, skills: ts.filter((t) => t.kind === "skill").map((t) => t.slug) };
      });
      const n = steps.reduce((p, s) => p * (s.tools.length || s.skills.length), 1);
      total++;
      combos += n;
      for (const s of steps) usedEdges.add(`${s.from}>${s.to}`);
      for (const a of trail) if (g.byEdge.has(`${a}>${a}`)) usedEdges.add(`${a}>${a}`);
      const score = trail.slice(1).reduce((p, b, i) => {
        const ts = slot(trail[i], b);
        return p + Math.log2(1 + ts.length) + ts[0].score * 0.5;
      }, 0) - steps.length * 10;
      found.push({ steps, polish: trail.filter((a) => g.byEdge.has(`${a}>${a}`)).map((a) => ({ at: a, tools: slot(a, a).map((t) => t.slug) })), combos: n, score });
      return;
    }
    const left = limit - (trail.length - 1);
    for (const b of g.next.get(at) ?? []) {
      if (trail.includes(b) || (d.get(b) ?? Infinity) > left - 1) continue;
      walk(b, [...trail, b]);
    }
  };
  // iterative deepening finds the shortest valid length; then one full pass allows DETOUR extra steps
  for (limit = 1; limit <= MAX_STEPS && !found.length; limit++) for (const s of o.from) if (d.has(s)) walk(s, [s]);
  if (found.length) {
    limit = Math.min(MAX_STEPS, found[0].steps.length + DETOUR);
    found.length = 0;
    total = combos = 0;
    usedEdges.clear();
    for (const s of o.from) if (d.has(s)) walk(s, [s]);
  }
  found.sort((a, b) => b.score - a.score || a.steps.length - b.steps.length || key(a).localeCompare(key(b)));
  return { top: found.slice(0, KEEP), total, combos, usedEdges };
}
const key = (p: Path) => [p.steps[0].from, ...p.steps.map((s) => s.to)].join(">");

export type Report = ReturnType<typeof coverage>;

/** C1–C6 (COMBINATIONS_PLAN §0). Reels/plays parts are filled in by the runner from the DB. */
export function coverage(tools: Tool[], g: ReturnType<typeof graph>, results: Map<string, ReturnType<typeof paths>>) {
  const used = new Set<string>();
  for (const r of results.values()) for (const e of r.usedEdges) used.add(e);
  const orphans = tools
    .filter((t) => t.kind !== "skill")
    .filter((t) => !g.caps.get(t.id)!.edges.some(([a, b]) => used.has(`${a}>${b}`)))
    .map((t) => ({ slug: t.slug, title: t.title, subcategory: t.subcategory, why: g.caps.get(t.id)!.edges.length ? "edges off every path" : "no capability" }));
  const produced = new Set([...g.byEdge.keys()].map((k) => k.split(">")[1]));
  const onPath = new Set([...used].flatMap((k) => k.split(">")));
  const basis = { set: 0, card: 0, shelf: 0, none: 0 };
  for (const c of g.caps.values()) basis[c.basis]++;
  const thin = [...results.entries()].flatMap(([o, r]) => (r.top[0]?.steps ?? []).filter((s) => s.tools.length === 1).map((s) => `${o}: ${s.from}→${s.to}`));
  return {
    tools: tools.length,
    c1_orphans: orphans,
    c2_uncovered: [...produced].filter((a) => !onPath.has(a)),
    c3_no_path: [...results.entries()].filter(([, r]) => r.total === 0).map(([o]) => o),
    c4_thin_steps: thin,
    c6_basis: basis,
    c7_skills: tools.filter((t) => t.kind === "skill").length,
    c7_unplaced: tools.filter((t) => t.kind === "skill" && !g.caps.get(t.id)!.edges.some(([a, b]) => used.has(`${a}>${b}`))).map((t) => t.slug),
    // platforms, components and kits are defined by their kind, so only tools, repos, prompts and guides can be guessed
    c6_inferred: tools.filter((t) => ["tool", "repo", "prompt", "guide"].includes(t.kind) && ["shelf", "none"].includes(g.caps.get(t.id)!.basis)).map((t) => t.slug),
    paths: [...results.values()].reduce((a, r) => a + r.total, 0),
    combos: [...results.values()].reduce((a, r) => a + r.combos, 0),
  };
}

export const PROCESS_REELS = Object.entries(REEL_THEMES).filter(([t]) => t !== "Mindset & ideas" && t !== "Not doing").flatMap(([, ids]) => ids);

// ---------- DB runner (npm run library:combine; also called by the sync)

type SQL = import("postgres").Sql;

export async function combine(sql: SQL) {
  const rows = await sql<(Omit<Tool, "score"> & { using: boolean; reel: boolean; inplay: boolean; pricing: string | null })[]>`
    select i.id::int, i.slug, i.title, i.kind::text, i.subcategory, i.pricing,
      coalesce(i.recall, i.title) as text,
      i.source->>'type' = 'instagram' as reel,
      exists (select 1 from user_item ui join users u on u.id = ui.user_id where ui.item_id = i.id and u.role = 'owner' and ui.flag = 'using') as using,
      exists (select 1 from links l join items p on p.id = l.from_id where l.to_id = i.id and p.kind = 'play') as inplay
    from items i where i.missing_at is null
      and i.kind::text = any(${["tool", "repo", "prompt", "guide", "platform", "learning_list", "component", "kit", "skill"]})`;
  const tools: Tool[] = rows.map((r) => ({
    id: r.id, slug: r.slug, title: r.title, kind: r.kind, subcategory: r.subcategory, text: r.text,
    score: (r.using ? 3 : 0) + (r.reel ? 2 : 0) + (r.inplay ? 1 : 0) + (r.pricing === "free_open_source" || r.pricing === "free" ? 1 : 0),
  }));
  const g = graph(tools);
  const results = new Map(OUTCOMES.map((o) => [o.key, paths(o, g)] as const));
  const report = coverage(tools, g, results);

  const live = new Set((await sql<{ slug: string }[]>`select slug from items where kind = 'play' and missing_at is null`).map((r) => r.slug));
  const evidenced = new Set((await sql<{ id: string }[]>`select r.meta->>'reelId' id from links l join items r on r.id = l.to_id join items p on p.id = l.from_id where l.relation = 'evidence' and p.kind = 'play'`).map((r) => r.id));
  const upgraded = (await sql<{ n: number }[]>`select count(*)::int n from items where kind = 'play' and missing_at is null and sections->>'upgrade' is not null`)[0].n;
  const ind = await sql<{ slug: string; independent: boolean; coupled: boolean; adapted: boolean; note: string | null }[]>`
    select slug, coalesce((meta->>'independent')::boolean, false) independent, exists (select 1 from jsonb_array_elements_text(coalesce(meta->'coupling', '[]')) c where c not in ('scripts', 'invocation')) coupled,
      coalesce((meta->>'adapted')::boolean, false) adapted, meta->>'portableNote' note
    from items where kind = 'skill' and missing_at is null`;
  const full = {
    ...report,
    c8_not_independent: ind.filter((r) => !r.independent).map((r) => r.slug),
    c9_coupled: ind.filter((r) => r.coupled).length,
    c9_unadapted: ind.filter((r) => r.coupled && !r.adapted).map((r) => r.slug),
    c5_process_reels: PROCESS_REELS.length,
    c5_unplayed_reels: PROCESS_REELS.filter((r) => !evidenced.has(r)),
    c5_plays: live.size,
    c5_upgraded: upgraded,
    unknown_plays: OUTCOMES.flatMap((o) => (o.plays ?? []).filter((p) => !live.has(p))),
    artifacts: Object.keys(ARTIFACTS).length,
    outcomes: OUTCOMES.length,
  };

  await sql.begin(async (tx) => {
    await tx`delete from capabilities`;
    const capRows = tools.map((t) => {
      const c = g.caps.get(t.id)!;
      return { item_id: t.id, ins: [...new Set(c.edges.map((e) => e[0]))], outs: [...new Set(c.edges.map((e) => e[1]))], edges: tx.json(c.edges as never), basis: c.basis };
    });
    for (let k = 0; k < capRows.length; k += 500) await tx`insert into capabilities ${tx(capRows.slice(k, k + 500))}`;
    await tx`delete from outcomes`;
    for (const [i, o] of OUTCOMES.entries()) {
      const r = results.get(o.key)!;
      await tx`insert into outcomes (key, title, domain, pitch, goal, position, paths, combos, plays)
        values (${o.key}, ${o.title}, ${o.domain}, ${o.pitch}, ${o.goal}, ${i}, ${r.total}, ${r.combos}, ${(o.plays ?? []).filter((p) => live.has(p))})`;
      for (const [rank, p] of r.top.entries())
        await tx`insert into outcome_paths (outcome, rank, steps, polish, combos, score)
          values (${o.key}, ${rank}, ${tx.json(p.steps as never)}, ${tx.json(p.polish as never)}, ${p.combos}, ${p.score})`;
    }
    await tx`insert into combine_runs (report) values (${tx.json(full as never)})`;
  });
  return full;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await import("../db/env.ts");
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {}, max: 2 });
  try {
    const r = await combine(sql);
    console.log(JSON.stringify({ ...r, c1_orphans: r.c1_orphans.length, c1_sample: r.c1_orphans.slice(0, 40).map((o) => `${o.slug} [${o.subcategory}] ${o.why}`), c4_thin_steps: r.c4_thin_steps.length, c4_sample: r.c4_thin_steps.slice(0, 20) }, null, 1));
  } finally {
    await sql.end();
  }
}
