// Pure builders for exporting a skill (SKILLS_PLAN §3, §7): the SKILL.md every agent reads, a one-file prompt for chat apps,
// and a .tar of the folder. No server imports, so the sync tests and the routes share it.

export type SkillSource = {
  name: string;
  description: string;
  core: string; // portable instructions (falls back to the original text)
  adapters: string | null;
  files: { path: string; body: string }[];
  credit: { author: string | null; licence: string | null; repo: string | null };
};

/** Where each agent looks for skills, and how you call one. The folder format is the same for all of them. */
export const TARGETS = [
  { key: "claude-code", label: "Claude Code", dir: "~/.claude/skills", call: (n: string) => `/${n}` },
  { key: "antigravity", label: "Antigravity", dir: "~/.gemini/antigravity/skills", call: (n: string) => `Use ${n} …` },
  { key: "gemini-cli", label: "Gemini CLI", dir: "~/.gemini/skills", call: (n: string) => `Use ${n} …` },
  { key: "codex", label: "Codex CLI", dir: "~/.codex/skills", call: (n: string) => `Use ${n} …` },
  { key: "cursor", label: "Cursor", dir: ".cursor/skills", call: (n: string) => `@${n}` },
  { key: "kiro", label: "Kiro", dir: "~/.kiro/skills", call: () => "loads automatically" },
  { key: "opencode", label: "OpenCode", dir: "~/.agents/skills", call: (n: string) => `opencode run @${n}` },
] as const;

const yaml = (s: string) => JSON.stringify(s.replace(/\s+/g, " ").trim());

export function skillMd(s: SkillSource): string {
  const credit = [s.credit.author && `author: ${s.credit.author}`, s.credit.licence && `licence: ${s.credit.licence}`, s.credit.repo && `source: ${s.credit.repo}`].filter(Boolean);
  return [
    "---",
    `name: ${s.name}`,
    `description: ${yaml(s.description || s.name)}`,
    ...(credit.length ? [`metadata:`, ...credit.map((c) => `  ${c}`)] : []),
    "---",
    "",
    s.core.trim(),
    ...(s.adapters ? ["", "## Adapters", "", s.adapters.trim()] : []),
    "",
  ].join("\n");
}

/** One paste-able prompt for chat apps (Gemini app / Nano Banana, ChatGPT, Claude.ai): core + text references inlined. */
export function flatPrompt(s: SkillSource): string {
  const refs = s.files.filter((f) => /\.(md|txt)$/i.test(f.path));
  return [
    `You are following the skill "${s.name}". ${s.description}`.trim(),
    "Follow these instructions for the rest of this conversation. Where they mention running code or tools you don't have, tell me exactly what to run and wait for my result.",
    "",
    s.core.trim(),
    ...refs.flatMap((f) => ["", `---`, `Reference: ${f.path}`, "", f.body.trim()]),
    "",
  ].join("\n");
}

// ---- tar (ustar), enough for a skill folder: regular files only

function header(path: string, size: number): Uint8Array {
  const h = new Uint8Array(512);
  const enc = new TextEncoder();
  let name = path, prefix = "";
  if (enc.encode(path).length > 100) {
    const cut = path.lastIndexOf("/", 154);
    prefix = path.slice(0, cut);
    name = path.slice(cut + 1);
  }
  const put = (s: string, off: number, len: number) => h.set(enc.encode(s).slice(0, len), off);
  const oct = (n: number, len: number) => n.toString(8).padStart(len - 1, "0") + "\0";
  put(name, 0, 100);
  put(oct(0o644, 8), 100, 8);
  put(oct(0, 8), 108, 8);
  put(oct(0, 8), 116, 8);
  put(oct(size, 12), 124, 12);
  put(oct(0, 12), 136, 12);
  put("        ", 148, 8);
  put("0", 156, 1);
  put("ustar\0", 257, 6);
  put("00", 263, 2);
  put(prefix, 345, 155);
  const sum = h.reduce((a, b) => a + b, 0);
  put(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8);
  return h;
}

/** A .tar holding `<folder>/<path>` for every file; extract with `tar -xf x.tar -C <skills dir>`. */
export function tar(folder: string, files: { path: string; body: string }[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  for (const f of files) {
    const data = enc.encode(f.body);
    parts.push(header(`${folder}/${f.path}`, data.length), data, new Uint8Array((512 - (data.length % 512)) % 512));
  }
  parts.push(new Uint8Array(1024));
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** Every file of the exported folder: SKILL.md first, then what the skill ships with. */
export const folderFiles = (s: SkillSource) => [{ path: "SKILL.md", body: skillMd(s) }, ...s.files];
