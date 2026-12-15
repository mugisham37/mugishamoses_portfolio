// Plays and campaigns from src/content/library/plays.ts → items; the combination engine (PLAYS_PLAN §2.3). No DB access.
import { CAMPAIGNS, DOMAINS, PLAYS } from "../../src/content/library/plays.ts";
import { OUTCOMES, rolesOf, shelfOf, type Medium, type Role } from "../../src/content/library/roles.ts";
import type { Item } from "./sources.ts";

const base = (over: Partial<Item> & Pick<Item, "sourcePath" | "slugBase" | "kind" | "title">): Item => ({
  recall: null, grp: null, subcategory: null, url: null, github: null, industries: [], tags: [], pricing: null,
  pricingDetail: null, status: null, verifiedOn: null, verifiedKind: "none", source: { type: "plays", label: "Plays" },
  sections: {}, meta: {}, warnings: [], ownerOnly: false, position: null, links: [], locked: null, ...over,
});

export function playItems(): Item[] {
  const plays = PLAYS.map((p, i) =>
    base({
      sourcePath: `plays/${p.slug}`,
      slugBase: p.slug,
      kind: "play",
      title: p.title,
      recall: p.outcome,
      grp: DOMAINS[p.domain].grp as Item["grp"],
      subcategory: DOMAINS[p.domain].label,
      tags: [...p.personas, p.origin, p.domain],
      sections: { what: p.outcome, stages: p.stages, proof: p.proof, check: p.checkNote, upgrade: p.upgrade ?? null },
      meta: { domain: p.domain, personas: p.personas, origin: p.origin, check: p.check, effort: p.effort, task: p.task ?? null, reels: p.reels, missing: p.stages.flatMap((s) => s.missing ?? []) },
      warnings: p.check === "warn" ? [p.checkNote] : [],
      ownerOnly: Boolean(p.ownerOnly),
      position: i,
    }),
  );
  const campaigns = CAMPAIGNS.map((c, i) =>
    base({ sourcePath: `campaigns/${c.slug}`, slugBase: c.slug, kind: "campaign", title: c.title, recall: c.outcome, subcategory: "Campaigns", sections: { what: c.outcome }, meta: { plays: c.plays }, position: i }),
  );
  return [...plays, ...campaigns];
}

/** Every play/campaign link the sync should write, by slug (resolved to ids against the DB). */
export function playLinks() {
  const out: { from: string; to: string; relation: string; stage: string | null }[] = [];
  for (const p of PLAYS) {
    for (const s of p.stages) {
      for (const t of [...s.tools, ...(s.alt ?? [])]) out.push({ from: p.slug, to: t, relation: s.tools.includes(t) ? "step" : "alt", stage: s.name });
      for (const k of s.skills ?? []) out.push({ from: p.slug, to: k, relation: "skill", stage: s.name });
    }
    for (const r of p.reels) out.push({ from: p.slug, to: `reels/${r}`, relation: "evidence", stage: null });
  }
  for (const c of CAMPAIGNS) c.plays.forEach((p, i) => out.push({ from: c.slug, to: p, relation: "step", stage: String(i + 1) }));
  return out;
}

// ---------- combination engine

export type Tool = { slug: string; title: string; kind: string; subcategory: string | null; pricing: string | null; reelProven: boolean; using: boolean };
export type Candidate = { key: string; template: string; title: string; chain: { role: Role; slug: string; title: string }[]; score: number };

const fits = (m: Medium, t: Tool) => {
  const tm = shelfOf(t.subcategory)?.medium ?? "any";
  return m === "any" || tm === "any" || tm === m;
};
export const toolScore = (t: Tool) =>
  (t.using ? 3 : 0) + (t.reelProven ? 2 : 0) + (t.pricing === "free_open_source" || t.pricing === "free" ? 1 : 0);

/** Beam search per outcome template: best distinct-tool chains not already written as a play. */
export function candidates(tools: Tool[], existing: Set<string>, perTemplate = 8, beam = 24): Candidate[] {
  const byRole = new Map<Role, Tool[]>();
  for (const t of tools) for (const r of rolesOf(t.slug, t.subcategory, t.kind)) byRole.set(r, [...(byRole.get(r) ?? []), t]);
  const out: Candidate[] = [];
  for (const o of OUTCOMES) {
    let partial: { chain: Tool[]; score: number }[] = [{ chain: [], score: 0 }];
    for (const role of o.chain) {
      const pool = (byRole.get(role) ?? []).filter((t) => fits(o.medium, t)).sort((a, b) => toolScore(b) - toolScore(a) || a.slug.localeCompare(b.slug)).slice(0, 12);
      partial = partial
        .flatMap((p) => pool.filter((t) => !p.chain.includes(t)).map((t) => ({ chain: [...p.chain, t], score: p.score + toolScore(t) })))
        .sort((a, b) => b.score - a.score || a.chain.map((t) => t.slug).join().localeCompare(b.chain.map((t) => t.slug).join()))
        .slice(0, beam);
      if (!partial.length) break;
    }
    let n = 0;
    for (const p of partial) {
      if (p.chain.length !== o.chain.length || n >= perTemplate) continue;
      const set = p.chain.map((t) => t.slug).sort().join("+");
      if (existing.has(set)) continue;
      out.push({
        key: `${o.key}:${p.chain.map((t) => t.slug).join(">")}`,
        template: o.key,
        title: `${o.title}: ${p.chain.map((t) => t.title).join(" → ")}`,
        chain: p.chain.map((t, i) => ({ role: o.chain[i], slug: t.slug, title: t.title })),
        score: p.score - o.chain.length * 0.25,
      });
      n++;
    }
  }
  return out;
}
