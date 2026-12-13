// Tiny, dependency-free readers for the Tools Markdown conventions.

export type Frontmatter = Record<string, string | string[]>;

/** YAML-ish frontmatter: `key: value`, `key: [a, b]`, quoted strings. Enough for every file in Tools/. */
export function splitFrontmatter(text: string): {
  data: Frontmatter;
  body: string;
} {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data: Frontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    const raw = kv[2].trim();
    if (raw.startsWith("[") && raw.endsWith("]")) {
      data[kv[1]] = raw.slice(1, -1).split(",").map(unquote).filter(Boolean);
    } else data[kv[1]] = unquote(raw);
  }
  return { data, body: text.slice(m[0].length) };
}

function unquote(s: string) {
  s = s.trim();
  return /^(["']).*\1$/.test(s) ? s.slice(1, -1) : s;
}

export const str = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v.join(", ") : (v ?? "")).trim();
export const list = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v : v ? [v] : [];

/** Some cards had their whole body indented 4 spaces (renders as a code block). Undo it. */
export function deindent(body: string): string {
  const lines = body.split("\n");
  const nonEmpty = lines.filter((l) => l.trim());
  const indented = nonEmpty.filter((l) => l.startsWith("    ")).length;
  if (nonEmpty.length && indented / nonEmpty.length > 0.4) {
    return lines.map((l) => (l.startsWith("    ") ? l.slice(4) : l)).join("\n");
  }
  return body;
}

export type Section = { heading: string; md: string };

/** Splits on `## ` (outside code fences). Returns the preamble and the sections in order. */
export function splitSections(body: string): {
  preamble: string;
  sections: Section[];
} {
  const sections: Section[] = [];
  let preamble: string[] = [];
  let cur: { heading: string; lines: string[] } | null = null;
  let fence = false;
  for (const line of body.split("\n")) {
    if (/^```/.test(line.trim())) fence = !fence;
    const h = !fence && line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      if (cur)
        sections.push({
          heading: cur.heading,
          md: cur.lines.join("\n").trim(),
        });
      cur = { heading: h[1], lines: [] };
    } else if (cur) cur.lines.push(line);
    else preamble.push(line);
  }
  if (cur)
    sections.push({ heading: cur.heading, md: cur.lines.join("\n").trim() });
  // Drop the H1 (and any duplicate H1s) from the preamble.
  preamble = preamble.filter((l) => !/^#\s/.test(l));
  return { preamble: preamble.join("\n").trim(), sections };
}

export function recallFrom(text: string): string | null {
  const m = text.match(/\*\*One-line recall:\*\*\s*(.+)/);
  return m ? stripMd(m[1]) : null;
}

/** Plain text for short fields (recall, list labels). */
export function stripMd(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function bullets(md: string): string[] {
  return md
    .split("\n")
    .filter((l) => /^\s*[-*]\s+/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").trim());
}

/** "**situation** → action" bullets; "Avoid when …" bullets go to avoid. */
export function parseWhen(md: string): {
  when: { situation: string; action: string }[];
  avoid: string[];
} {
  const when: { situation: string; action: string }[] = [];
  const avoid: string[] = [];
  for (const b of bullets(md)) {
    const plain = stripMd(b);
    if (/^avoid\b/i.test(plain)) {
      avoid.push(plain.replace(/^avoid( it)?( when)?[:,]?\s*/i, ""));
      continue;
    }
    const arrow = b.split(/\s*(?:→|->)\s*/);
    if (arrow.length >= 2)
      when.push({
        situation: stripMd(arrow[0]),
        action: stripMd(arrow.slice(1).join(" → ")),
      });
    else {
      const bold = b.match(/^\*\*(.+?)\*\*[:\s—-]*(.*)$/);
      if (bold)
        when.push({ situation: stripMd(bold[1]), action: stripMd(bold[2]) });
      else when.push({ situation: plain, action: "" });
    }
  }
  return { when, avoid };
}

export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const humanize = (folder: string) =>
  folder
    .replace(/^\d+_/, "")
    .replace(/_/g, " ")
    .replace(/\bMd\b/g, "")
    .trim()
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/(?<=\s)([A-Z])(?=[a-z])/g, (c) => c.toLowerCase())
    .replace(
      /\b(ai|ui|vfx|cad|cli|cv|ide|sdks?|seo|api|apis|3d|mcp|llms?|js)\b/gi,
      (w) =>
        w
          .toUpperCase()
          .replace("SDKS", "SDKs")
          .replace("APIS", "APIs")
          .replace("LLMS", "LLMs"),
    );
