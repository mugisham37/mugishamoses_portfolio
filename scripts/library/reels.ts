// Reads ~/Desktop/Instagram/transcripts/*.md into `reel` items. No DB access, no writes to the folder.
// Tool links (reel → cards it introduced) are made by the sync from cards' source.ref.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { LOCKED_REELS, REEL_THEMES } from "../../src/content/library/plays.ts";
import type { Item } from "./sources.ts";

const THEME_GROUP: Record<string, string> = {
  "Ship & secure apps": "dev", "Get found": "career", "Money from apps": "career", "Design craft": "web",
  "AI video": "motion", "3D with agents": "motion", "Ads & content": "career", "Growth & sales": "career",
  "Agents & automation": "ai", Maker: "dev", "Career & income": "career", "Mindset & ideas": "learning", "Not doing": "learning",
};

export type Reel = { id: string; url: string | null; creator: string | null; text: string; analysis: string | null };

/** Pure: one transcript file → its parts. Pasted files have no Source/Text headings; their body is the text. */
export function parseReel(id: string, md: string): Reel {
  const url = md.match(/^- Source: (\S+)/m)?.[1] ?? null;
  const creator = md.match(/^- Caption: Video by ([^\s(]+)/m)?.[1] ?? null;
  const [body, analysis] = md.split(/^## Analysis\s*$/m);
  const text = body.includes("## Text")
    ? (body.split(/^## Text\s*$/m)[1] ?? "").split(/^## Timestamped/m)[0]
    : body.replace(/^#.*$/gm, "").replace(/^- (Source|Caption|Language):.*$/gm, "");
  return { id, url, creator, text: text.trim(), analysis: analysis?.trim() || null };
}

const firstSentence = (s: string) => {
  const one = s.replace(/\s+/g, " ").trim().split(/(?<=[.?!])\s/)[0] ?? "";
  return one.length > 110 ? `${one.slice(0, 107).trimEnd()}…` : one;
};

export function readReels(dir: string): { items: Item[]; ok: boolean } {
  const tx = join(dir, "transcripts");
  if (!existsSync(tx)) return { items: [], ok: false };
  const themeOf = new Map(Object.entries(REEL_THEMES).flatMap(([t, ids]) => ids.map((id) => [id, t] as const)));
  const items: Item[] = [];
  for (const f of readdirSync(tx).filter((n) => n.endsWith(".md")).sort()) {
    const id = basename(f, ".md");
    if (id.startsWith("watchv")) continue; // test download, not a reel
    const r = parseReel(id, readFileSync(join(tx, f), "utf8"));
    if (!r.text && !r.analysis) continue;
    const theme = themeOf.get(id) ?? "Unsorted";
    items.push({
      sourcePath: `reels/${id}`,
      slugBase: `reel-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
      kind: "reel",
      title: firstSentence(r.text || r.analysis || id) || id,
      recall: r.creator ? `@${r.creator}` : "Pasted transcript",
      grp: (THEME_GROUP[theme] ?? null) as Item["grp"],
      subcategory: theme,
      url: r.url,
      github: null,
      industries: [],
      tags: ["instagram", ...(r.creator ? [r.creator] : [])],
      pricing: null,
      pricingDetail: null,
      status: null,
      verifiedOn: null,
      verifiedKind: "none",
      source: { type: "instagram", label: "Instagram reel", ref: id },
      sections: { what: r.text, ...(r.analysis ? { analysis: r.analysis } : {}) },
      meta: { reelId: id, creator: r.creator },
      warnings: LOCKED_REELS[id] ? [LOCKED_REELS[id]] : [],
      ownerOnly: false,
      position: null,
      links: [],
      locked: LOCKED_REELS[id] ?? "Reels are other people's content: kept private.",
    });
  }
  return { items, ok: true };
}
