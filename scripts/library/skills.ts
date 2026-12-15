// Agent skills (SKILLS_PLAN §4) → items of kind "skill", with the text files each skill ships with.
// Reads SKILLS_DIR: antigravity-awesome-skills, Claude Skills/Marketing (wins over antigravity copies), and your own skills.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Item } from "./sources.ts";

type Work = {
  portable: Record<string, { edits: { find: string; replace: string }[]; adapters: string; requires: string[]; notes: string }>;
  notPortable: Record<string, string>;
  own: Record<string, { skillMd: string; adapters: string; files: { path: string; body: string }[] }>;
  profiles: Record<string, { edges: string[]; worksWith: string[] }>;
};
const WORK: Work = JSON.parse(readFileSync(fileURLToPath(new URL("../../src/content/library/skillwork.json", import.meta.url)), "utf8"));

/** Apply exact-once replacements; any that no longer match (upstream changed) are reported, never guessed. */
export function applyEdits(body: string, edits: { find: string; replace: string }[]) {
  let out = body;
  const missed: string[] = [];
  for (const e of edits) {
    if (out.split(e.find).length === 2) out = out.replace(e.find, () => e.replace);
    else missed.push(e.find.slice(0, 60));
  }
  return { out, missed };
}

// AWS's documented example key and bare PEM headers in templates are not secrets
const SECRET = /(sk-[A-Za-z0-9]{20,}|AKIA(?!IOSFODNN7EXAMPLE)[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[bp]-[A-Za-z0-9-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----\s*\n[A-Za-z0-9+/]{40})/;

/** Links to files the skill does not ship (a sibling repo's registry, someone's home folder) become plain text, so the installed folder has no dead links. */
export function unlinkMissing(body: string, files: SkillFile[]) {
  const have = new Set(files.map((f) => f.path));
  return body.replace(/\[([^\]]*)\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (m, text: string, href: string) => {
    const p = href.replace(/^\.\//, "").split("#")[0];
    return have.has(p) || !/\.(md|py|sh|js|ts|json|txt)$/.test(p) ? m : text;
  });
}

/** I1–I6 (SKILLS_PLAN §1). */
export function independence(o: { coupled: boolean; adapted: boolean; requires: string[]; core: string; files: SkillFile[]; origin: boolean }) {
  const have = new Set(o.files.map((f) => f.path));
  const links = [...o.core.matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g)].map((m) => m[1].replace(/^\.\//, "").split("#")[0]).filter(Boolean);
  const r = {
    I1: !o.coupled || o.adapted,
    I2: o.requires.length === 0,
    I3: links.every((l) => have.has(l) || !/\.(md|py|sh|js|ts|json|txt)$/.test(l)),
    I4: !SECRET.test(o.core) && !o.files.some((f) => SECRET.test(f.body)),
    I5: true, // install folder + chat prompt are generated for every skill
    I6: o.origin,
  };
  return { ...r, ok: Object.values(r).every(Boolean) };
}

export type SkillFile = { path: string; body: string };
export type Coupling = "mcp" | "composio" | "invocation" | "scripts" | `tool:${string}` | `needs-skill:${string}`;

const TEXT = /\.(md|mdx|py|sh|js|mjs|cjs|ts|json|txt|ya?ml|toml|html|css|csv|xml)$/i;
const MAX_FILE = 256_000;
const LOCK_RISK = new Set(["critical", "offensive"]);

const SHELF: Record<string, string> = {
  development: "Dev skills", "data-ai": "AI & data skills", security: "Security skills", infrastructure: "Infra skills",
  architecture: "Architecture skills", workflow: "Workflow skills", business: "Business skills", testing: "Testing skills",
};
const GENERAL: [RegExp, string][] = [
  [/\b(seo|marketing|copy|ads?|growth|email|social|brand|content|cro|launch|pricing)\b/i, "Marketing skills"],
  [/\b(design|ui|ux|figma|css|animation|motion|3d|image|video|visual)\b/i, "Design & media skills"],
  [/\b(write|writing|docs?|documentation|blog|story)\b/i, "Writing skills"],
  [/\b(legal|advogad|finance|account|tax|invest)\w*/i, "Business skills"],
];

/** Front-matter with `>`/`|` blocks and nested maps flattened to "a.b" keys. */
export function frontMatter(text: string): { data: Record<string, string>; body: string } {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data: Record<string, string> = {};
  const lines = m[1].split(/\r?\n/);
  let parent = "";
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^(\s*)([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, indent, k, raw] = kv;
    const key = indent ? `${parent}.${k}` : k;
    if (!indent) parent = k;
    let v = raw.trim();
    if (v === ">" || v === "|" || v === ">-" || v === "|-") {
      const block: string[] = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1]) && !/^\s+[A-Za-z0-9_-]+:\s/.test(lines[i + 1])) block.push(lines[++i].trim());
      v = block.join(v.startsWith(">") ? " " : "\n");
    }
    if (v) data[key] = /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v;
  }
  return { data, body: text.slice(m[0].length) };
}

/** What ties a skill to one tool (SKILLS_PLAN §5.1). Product names are only coupling when used as instructions, so this is a hint. */
export function coupling(body: string, names: Set<string>, self: string, hasScripts: boolean): Coupling[] {
  const out = new Set<Coupling>();
  if (/\bmcp\b|mcp server|mcp__/i.test(body)) out.add("mcp");
  if (/\b(composio|rube)\b/i.test(body)) out.add("composio");
  if (/(^|\s)[/@][a-z0-9][a-z0-9-]{2,}\b/m.test(body.replace(/https?:\/\/\S+/g, "")) && /\b(invoke|use|run|type)\b/i.test(body)) out.add("invocation");
  if (hasScripts) out.add("scripts");
  for (const [re, t] of [[/generate_image\b/, "generate_image"], [/nano ?banana/i, "nano-banana"], [/\bkie\b/i, "kie"], [/\bcursor\b(?! ?(position|pagination|based))/i, "cursor"], [/\bclaude code\b/i, "claude-code"], [/\bantigravity\b/i, "antigravity"], [/\bgemini cli\b/i, "gemini-cli"], [/\bcodex\b/i, "codex"]] as [RegExp, string][])
    if (re.test(body)) out.add(`tool:${t}`);
  for (const n of body.matchAll(/(?:@|\/|`)([a-z0-9][a-z0-9-]{3,})`?\s+skill|\bskill[s]?\s+`?([a-z0-9][a-z0-9-]{3,})`?/gi)) {
    const s = (n[1] ?? n[2]).toLowerCase();
    if (s !== self && names.has(s)) out.add(`needs-skill:${s}`);
  }
  return [...out].sort();
}

function files(dir: string): SkillFile[] {
  const out: SkillFile[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d).sort()) {
      const p = join(d, f);
      if (f.startsWith(".") || f === "node_modules") continue;
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (TEXT.test(f) && st.size < MAX_FILE && relative(dir, p) !== "SKILL.md") out.push({ path: relative(dir, p), body: readFileSync(p, "utf8").replace(/\0/g, "") });
    }
  };
  walk(dir);
  return out;
}

const head = (dir: string) => {
  try { return execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { return null; }
};
const lang = (t: string) => (/\b(de la|para|uma|você|não|para el|proyectos|seu)\b/i.test(t) ? "pt/es" : /[一-鿿]/.test(t) ? "zh" : "en");

type Raw = { name: string; dir: string; collection: string; upstream: string | null; commit: string | null; text: string; files: SkillFile[]; extra?: Record<string, unknown> };

export function readSkills(root: string): { items: Item[]; files: Map<string, SkillFile[]>; ok: boolean; notes: string[] } {
  const notes: string[] = [];
  if (!existsSync(root)) return { items: [], files: new Map(), ok: false, notes: [`SKILLS_DIR not found: ${root}`] };
  const raws = new Map<string, Raw>();
  const ag = join(root, "antigravity-awesome-skills");
  const catalog = new Map<string, { category?: string; tags?: string[]; triggers?: string[] }>();
  const bundles = new Map<string, string[]>();
  const workflows = new Map<string, string[]>();
  const packs: { id: string; title: string; what: string; skills: string[]; steps?: { title: string; goal: string; skills: string[] }[] }[] = [];
  if (existsSync(ag)) {
    const commit = head(ag);
    const read = <T,>(f: string, d: T): T => (existsSync(join(ag, "data", f)) ? JSON.parse(readFileSync(join(ag, "data", f), "utf8")) : d);
    for (const s of read<{ skills: { id: string; category?: string; tags?: string[]; triggers?: string[] }[] }>("catalog.json", { skills: [] }).skills) catalog.set(s.id, s);
    for (const [b, v] of Object.entries(read<{ bundles: Record<string, { description?: string; skills?: string[] }> }>("bundles.json", { bundles: {} }).bundles)) {
      for (const s of v.skills ?? []) bundles.set(s, [...(bundles.get(s) ?? []), b]);
      packs.push({ id: `bundle-${b}`, title: `Skill bundle: ${b.replace(/-/g, " ")}`, what: v.description ?? "", skills: v.skills ?? [] });
    }
    for (const w of read<{ workflows: { id: string; name: string; description?: string; steps?: { title: string; goal: string; recommendedSkills?: string[] }[] }[] }>("workflows.json", { workflows: [] }).workflows) {
      for (const s of (w.steps ?? []).flatMap((x) => x.recommendedSkills ?? [])) workflows.set(s, [...new Set([...(workflows.get(s) ?? []), w.name])]);
      const steps = (w.steps ?? []).map((x) => ({ title: x.title, goal: x.goal, skills: x.recommendedSkills ?? [] }));
      packs.push({ id: `workflow-${w.id}`, title: `Skill workflow: ${w.name}`, what: w.description ?? "", skills: [...new Set(steps.flatMap((x) => x.skills))], steps });
    }
    const dir = join(ag, "skills");
    for (const n of readdirSync(dir).sort()) {
      const d = join(dir, n);
      if (!statSync(d).isDirectory() || !existsSync(join(d, "SKILL.md"))) continue;
      raws.set(n, { name: n, dir: d, collection: "antigravity", upstream: "https://github.com/sickn33/antigravity-awesome-skills", commit, text: readFileSync(join(d, "SKILL.md"), "utf8"), files: files(d) });
    }
  }
  const mk = join(root, "Claude Skills/Marketing");
  if (existsSync(join(mk, "skills"))) {
    const commit = head(mk);
    for (const n of readdirSync(join(mk, "skills")).sort()) {
      const d = join(mk, "skills", n);
      if (!existsSync(join(d, "SKILL.md"))) continue;
      const also = raws.has(n) ? ["antigravity"] : [];
      raws.set(n, { name: n, dir: d, collection: "marketing", upstream: "https://github.com/coreyhaines31/marketingskills", commit, text: readFileSync(join(d, "SKILL.md"), "utf8"), files: files(d), extra: { alsoIn: also, licence: "MIT", author: "Corey Haines" } });
    }
  }
  // your own skills: the Nano Banana JSON prompting skill, and video-to-website (two loose files → one skill + a reference)
  const nb = join(root, "nanobana to jason");
  if (existsSync(join(nb, "SKILL.md")))
    raws.set("structured-image-prompting", { name: "structured-image-prompting", dir: nb, collection: "own", upstream: null, commit: null, text: readFileSync(join(nb, "SKILL.md"), "utf8"), files: files(nb), extra: { licence: "own", author: "you" } });
  const vw = join(root, "video to website skill");
  if (existsSync(join(vw, "video to website.md"))) {
    const ref = existsSync(join(vw, "fronted design.md")) ? [{ path: "references/frontend-design.md", body: readFileSync(join(vw, "fronted design.md"), "utf8") }] : [];
    raws.set("video-to-website", { name: "video-to-website", dir: vw, collection: "own", upstream: null, commit: null, text: readFileSync(join(vw, "video to website.md"), "utf8"), files: ref, extra: { licence: "own", author: "you" } });
  }

  const names = new Set(raws.keys());
  const items: Item[] = [];
  const fileMap = new Map<string, SkillFile[]>();
  for (const [pos, r] of [...raws.values()].entries()) {
    const { data, body } = frontMatter(r.text.replace(/\0/g, ""));
    const cat = catalog.get(r.name);
    const risk = (data.risk ?? "unknown").toLowerCase();
    const desc = (data.description ?? body.match(/^#\s.*\n+([^\n#][^\n]+)/m)?.[1] ?? "").trim();
    const category = r.collection === "marketing" ? "business" : cat?.category ?? data.category ?? "general";
    const shelf = r.collection === "marketing" ? "Marketing skills" : SHELF[category] ?? GENERAL.find(([re]) => re.test(`${r.name} ${desc}`))?.[1] ?? "General skills";
    const hasScripts = r.files.some((f) => /\.(py|sh|js|mjs|cjs|ts)$/.test(f.path));
    const sourcePath = `skills/${r.collection}/${r.name}`;
    const licence = (r.extra?.licence as string) ?? data.license ?? (r.collection === "antigravity" ? "MIT / CC BY 4.0 (per source)" : null);
    const lock = LOCK_RISK.has(risk) ? `Risk "${risk}": offensive or high-impact security content, kept private.` : null;
    const slug = `skill-${r.name}`;
    const port = WORK.portable[slug];
    const own = WORK.own[slug];
    const prof = WORK.profiles[slug];
    const coupled = coupling(body, names, r.name, hasScripts).some((c) => c !== "scripts" && c !== "invocation");
    const applied = port ? applyEdits(body, port.edits) : null;
    if (applied?.missed.length) notes.push(`${slug}: ${applied.missed.length} portable edit(s) no longer match upstream`);
    const ownBody = own ? frontMatter(own.skillMd).body : null;
    const shipped = own ? own.files : r.files;
    const draft = ownBody ?? (applied && port.edits.length ? applied.out : body);
    const fixed = unlinkMissing(draft, shipped);
    const core = fixed === body ? null : fixed;
    const requires = port?.requires ?? [];
    const ind = independence({ coupled: coupled && !own, adapted: Boolean(port) && !WORK.notPortable[slug], requires, core: core ?? body, files: shipped, origin: Boolean(r.upstream || r.collection === "own") });
    fileMap.set(sourcePath, shipped);
    items.push({
      sourcePath, slugBase: `skill-${r.name}`, kind: "skill",
      title: data.name && !/^[a-z0-9-]+$/.test(data.name) ? data.name : r.name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()),
      recall: desc.slice(0, 400) || null, grp: "ai", subcategory: shelf, url: r.upstream ? `${r.upstream}/tree/main/skills/${r.name}` : null, github: null,
      industries: [], tags: [...new Set([...(cat?.tags ?? []), r.collection, lang(`${desc} ${body.slice(0, 2000)}`) !== "en" ? `lang:${lang(desc + body.slice(0, 2000))}` : ""].filter(Boolean))].slice(0, 12),
      pricing: "free_open_source", pricingDetail: null, status: null, verifiedOn: null, verifiedKind: "none",
      source: { type: "skills", label: r.collection, ...(r.upstream ? { repo: r.upstream } : {}), ...(r.commit ? { commit: r.commit } : {}) },
      sections: { what: own ? (frontMatter(own.skillMd).data.description ?? desc) : desc, original: body, core, adapters: own?.adapters ?? port?.adapters ?? null },
      meta: {
        collection: r.collection, name: r.name, risk, category, source: data.source ?? null, author: (r.extra?.author as string) ?? data.author ?? null, licence,
        bundles: bundles.get(r.name) ?? [], workflows: workflows.get(r.name) ?? [], triggers: (cat?.triggers ?? []).slice(0, 20),
        tools: data.tools ?? data["allowed-tools"] ?? null, language: lang(`${desc} ${body.slice(0, 2000)}`),
        coupling: coupling(body, names, r.name, hasScripts), ...(r.extra?.alsoIn ? { alsoIn: r.extra.alsoIn } : {}),
        files: shipped.map((f) => f.path), adapted: Boolean(port || own), requires, portableNote: WORK.notPortable[slug] ?? port?.notes ?? null,
        worksWith: prof?.worksWith ?? [], independence: ind, independent: ind.ok,
      },
      warnings: lock ? [lock] : [], ownerOnly: Boolean(lock), position: pos, links: [], locked: lock,
    });
  }
  // bundles and workflows: packs of standalone skills (SKILLS_PLAN §5.4); a skill never depends on its pack
  const pathOf = new Map(items.map((i) => [i.meta.name as string, i.sourcePath]));
  for (const [pos, p] of packs.entries()) {
    const known = p.skills.filter((n) => pathOf.has(n));
    items.push({
      sourcePath: `skillpacks/${p.id}`, slugBase: p.id, kind: "campaign", title: p.title, recall: p.what || null, grp: "ai", subcategory: "Skill packs",
      url: null, github: null, industries: [], tags: ["skills"], pricing: null, pricingDetail: null, status: null, verifiedOn: null, verifiedKind: "none",
      source: { type: "skills", label: "antigravity" }, sections: { what: p.what, steps: p.steps ?? null }, meta: { skills: known, missing: p.skills.filter((n) => !pathOf.has(n)), pack: true },
      warnings: [], ownerOnly: false, position: 10_000 + pos, links: known.map((n) => ({ path: pathOf.get(n)!, relation: "step" })), locked: null,
    });
  }
  notes.push(`${items.length - packs.length} skills + ${packs.length} packs (${[...raws.values()].filter((r) => r.collection === "marketing").length} marketing, ${[...raws.values()].filter((r) => r.collection === "own").length} own)`);
  return { items, files: fileMap, ok: true, notes };
}
