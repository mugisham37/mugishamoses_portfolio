// Pure helpers (no server-only import) so node:test can load them.
import type { TaskRow } from "./tasks";

// Small synonym table for plain-language misses.
// shortcut: no embeddings; add pgvector similarity if keyword search misses too often.
const SYN: Record<string, string> = { bg: "background", img: "image", vid: "video", ai: "ai", llm: "model", tts: "voice", ui: "interface", db: "database", oss: "open" };
const KIND_HINT: Record<string, string> = {
  repo: "repo", repos: "repo", prompt: "prompt", prompts: "prompt", guide: "guide", guides: "guide", video: "video",
  videos: "video", book: "book", books: "book", film: "film", films: "film", movie: "film", job: "job", jobs: "job",
};
export const GROUP_ORDER = ["task", "tool", "repo", "prompt", "guide", "video", "book", "film", "learning_list", "platform", "game", "kit", "component", "play", "campaign", "reel", "skill", "job"];

export type Hit = { id: number; slug: string; kind: string; title: string; recall: string | null; grp: string | null; url: string | null; pricing: string | null; has_image?: boolean };

export function parse(q: string) {
  const f: { kinds: string[]; pricing: string[]; tags: string[]; words: string[] } = { kinds: [], pricing: [], tags: [], words: [] };
  for (const raw of q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 12)) {
    if (raw === "free:" || raw === "free") f.pricing.push("free", "free_open_source", "freemium");
    else if (raw === "oss:" || raw === "oss") f.pricing.push("free_open_source");
    else if (raw.startsWith("kind:")) f.kinds.push(raw.slice(5));
    else if (raw.startsWith("#") && raw.length > 1) f.tags.push(raw.slice(1));
    else if (KIND_HINT[raw] && f.words.length + f.kinds.length > 0) f.kinds.push(KIND_HINT[raw]);
    else f.words.push(SYN[raw] ?? raw);
  }
  return f;
}


export function csv(rows: TaskRow[]) {
  const cell = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // CSV-injection guard: spreadsheet formulas start with = + - @
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const head = ["stage", "title", "what it's for", "pricing", "licence", "stars", "verified", "url", "library"];
  return [head, ...rows.map((r) => [r.stage, r.title, r.recall, r.pricing, r.license, r.stars, r.verified_on, r.url, `/library/t/${r.slug}`])]
    .map((r) => r.map(cell).join(","))
    .join("\n");
}
