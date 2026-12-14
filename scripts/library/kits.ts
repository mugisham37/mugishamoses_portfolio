// Reads every template in TEMPLATES_DIR into a `kit` item plus one `component` item per gallery entry.
// A template is a folder with registry.json + demo/registry/*.tsx (Template1 layout); kit.json is optional.
// No DB access and no writes to the template.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join, normalize } from "node:path";
import { slugify } from "./parse/md.ts";
import type { Item } from "./sources.ts";

export type Entry = { slug: string; name: string; category: string; description: string; seeds: string[] };

type KitJson = {
  name?: string;
  tagline?: string;
  galleryUrl?: string | null;
  publicGalleryUrl?: string | null;
  repoUrl?: string | null;
  credit?: string | null;
  lockPaths?: string[];
  lockCategories?: string[];
};

const LIT = /"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|`([^`]*)`/g;
const PATH = /^[\w@()[\]./-]+\.(tsx?|css|json)$/;

/** Pure: gallery entries from one demo-registry source. Resolves `const X = "…"`, `const X = […]`, `${X}`, `...X`
 *  and `files: X`; helper calls like atoms("a") are skipped (the import closure usually recovers their files). */
export function parseDemo(src: string): Entry[] {
  const consts = new Map<string, string>();
  for (const m of src.matchAll(/const (\w+) = (?:"([^"]*)"|'([^']*)'|`([^`$]*)`);/g)) consts.set(m[1], m[2] ?? m[3] ?? m[4]);
  const arrays = new Map<string, string>();
  for (const m of src.matchAll(/const (\w+) = \[([\s\S]*?)\];/g)) arrays.set(m[1], m[2]);

  const paths = (text: string, depth = 0): string[] => {
    const out: string[] = [];
    for (const m of text.matchAll(LIT)) {
      const v = (m[1] ?? m[2] ?? m[3]).replace(/\$\{(\w+)\}/g, (all, k: string) => consts.get(k) ?? all);
      if (!v.includes("${") && PATH.test(v)) out.push(v);
    }
    if (depth < 3)
      for (const m of text.matchAll(/(?:\.\.\.|^\s*)(\w+)\b/gm)) {
        const body = arrays.get(m[1]);
        if (body) out.push(...paths(body, depth + 1));
      }
    return out;
  };

  const starts = [...src.matchAll(/\bslug:\s*"/g)].map((m) => m.index!);
  return starts.flatMap((at, k) => {
    const chunk = src.slice(at, starts[k + 1] ?? src.length);
    const field = (key: string) => {
      const m = chunk.match(new RegExp(`\\b${key}:\\s*(?:"((?:\\\\.|[^"\\\\])*)"|'((?:\\\\.|[^'\\\\])*)'|\`([^\`]*)\`)`));
      if (!m) return "";
      return m[1] !== undefined ? (JSON.parse(`"${m[1]}"`) as string) : (m[2] ?? m[3]);
    };
    const slug = field("slug");
    if (!slug) return [];
    const f = chunk.indexOf("files:");
    const end = chunk.indexOf("demos:", f);
    const filesText = f < 0 ? "" : chunk.slice(f + 6, end < 0 ? undefined : end).replace(/^\s*(\w+)\s*,/, "$1\n");
    return [{ slug, name: field("name") || slug, category: field("category") || "Other", description: field("description"), seeds: [...new Set(paths(filesText))] }];
  });
}

const EXTS = ["", ".tsx", ".ts", "/index.tsx", "/index.ts"];
const BUILTIN = new Set(builtinModules);

/** Every local file the seeds import (transitively) and the npm packages they need. */
export function closure(root: string, seeds: string[], versions: Record<string, string>) {
  const files = new Set<string>();
  const deps = new Set<string>();
  const resolve = (base: string) => {
    for (const e of EXTS) {
      const p = base + e;
      if (existsSync(join(root, p)) && statSync(join(root, p)).isFile()) return normalize(p);
    }
    return null;
  };
  const queue = seeds.map((s) => resolve(s)).filter((p): p is string => Boolean(p));
  while (queue.length) {
    const file = queue.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    if (!/\.tsx?$/.test(file)) continue;
    const src = readFileSync(join(root, file), "utf8");
    for (const m of src.matchAll(/(?:from|import|import\()\s*["']([^"']+)["']/g)) {
      const spec = m[1];
      if (spec.startsWith("@/") || spec.startsWith(".")) {
        const p = resolve(spec.startsWith("@/") ? spec.slice(2) : join(dirname(file), spec));
        if (p) queue.push(p);
      } else if (!spec.startsWith("node:") && !BUILTIN.has(spec)) {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (versions[pkg] && pkg !== "react" && pkg !== "react-dom") deps.add(`${pkg}@${versions[pkg]}`);
      }
    }
  }
  return { files: [...files].sort(), deps: [...deps].sort() };
}

const LAYERS: [RegExp, string][] = [
  [/^components\/ui\//, "Primitives"],
  [/^components\/(composed|charts|effects)\//, "Composed"],
  [/^components\/blocks\//, "Blocks"],
  [/^components\/marketing\//, "Marketing"],
  [/^(styles|tailwind)/, "Foundations"],
];
export const layerOf = (seeds: string[]) => LAYERS.find(([re]) => seeds.some((s) => re.test(s)))?.[1] ?? "Foundations";

export function lockReason(e: Pick<Entry, "category">, files: string[], k: KitJson): string | null {
  if (k.lockCategories?.includes(e.category)) return `${e.category} entries are locked private (kit.json)`;
  const hit = files.find((f) => k.lockPaths?.some((p) => f.startsWith(p)));
  return hit ? `Uses ${hit}, which is locked private (kit.json)` : null;
}

export const seedName = (p: string) => p.replace(/\/index\.tsx?$/, "").replace(/\.\w+$/, "").split("/").pop()!;

const json = <T>(p: string, fallback: T): T => (existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as T) : fallback);

export function readKits(dir: string): { items: Item[]; notes: string[] } {
  const items: Item[] = [];
  const notes: string[] = [];
  if (!existsSync(dir)) return { items, notes: [`TEMPLATES_DIR not found: ${dir}`] };
  for (const name of readdirSync(dir).sort()) {
    const root = join(dir, name);
    if (!existsSync(join(root, "registry.json")) || !existsSync(join(root, "demo/registry"))) continue;
    const reg = json<{ homepage?: string; items?: { name: string }[] }>(join(root, "registry.json"), {});
    const pkg = json<{ license?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>(join(root, "package.json"), {});
    const k: KitJson = { galleryUrl: reg.homepage ?? null, ...json<KitJson>(join(root, "kit.json"), {}) };
    const versions = { ...pkg.devDependencies, ...pkg.dependencies };
    const regNames = new Set((reg.items ?? []).map((r) => r.name));
    const kitSlug = slugify(k.name ?? name);
    const kitPath = `kits/${name}`;
    // registry items for an entry: its own slug, else the seed files' names (components/composed/table/index.ts → table)
    const install = (url: string | null | undefined, slug: string, seeds: string[] = []) => {
      const names = regNames.has(slug) ? [slug] : [...new Set(seeds.map(seedName).filter((n) => regNames.has(n)))];
      return url && names.length ? `npx shadcn@latest add ${names.map((n) => `${url.replace(/\/$/, "")}/r/${n}.json`).join(" ")}` : null;
    };
    const stack = ["next", "react", "tailwindcss"].filter((p) => versions[p]).map((p) => `${p} ${versions[p].replace(/^\D+/, "")}`);

    const entries = readdirSync(join(root, "demo/registry"))
      .filter((f) => f.endsWith(".tsx"))
      .sort()
      .flatMap((f) => parseDemo(readFileSync(join(root, "demo/registry", f), "utf8")));
    const categories: Record<string, number> = {};
    let locked = 0;
    for (const [pos, e] of entries.entries()) {
      const { files, deps } = closure(root, e.seeds, versions);
      if (!files.length) notes.push(`${name}/${e.slug}: no files resolved`);
      const lock = lockReason(e, files, k);
      if (lock) locked++;
      categories[e.category] = (categories[e.category] ?? 0) + 1;
      items.push({
        sourcePath: `${kitPath}/${e.slug}`,
        slugBase: `${kitSlug}-${e.slug}`,
        kind: "component",
        title: e.name,
        recall: e.description || null,
        grp: "kits",
        subcategory: e.category,
        url: k.galleryUrl ? `${k.galleryUrl.replace(/\/$/, "")}/docs/${e.slug}` : null,
        github: null,
        industries: ["development", "web_design"],
        tags: [kitSlug, layerOf(e.seeds).toLowerCase()],
        pricing: null,
        pricingDetail: null,
        status: null,
        verifiedOn: null,
        verifiedKind: "none",
        source: { type: "template", label: name },
        sections: { what: e.description },
        meta: {
          kit: k.name ?? name,
          kitPath,
          entry: e.slug,
          layer: layerOf(e.seeds),
          files,
          deps,
          install: install(k.galleryUrl, e.slug, e.seeds),
          publicInstall: install(k.publicGalleryUrl, e.slug, e.seeds),
          licence: pkg.license ?? null,
          credit: k.credit ?? null,
        },
        warnings: [],
        ownerOnly: false,
        position: pos,
        links: [{ path: kitPath, relation: "part_of" }],
        locked: lock,
      });
    }
    items.push({
      sourcePath: kitPath,
      slugBase: kitSlug,
      kind: "kit",
      title: k.name ?? name,
      recall: k.tagline ?? `${entries.length} reusable components`,
      grp: "kits",
      subcategory: "Kits",
      url: k.galleryUrl ?? null,
      github: null,
      industries: ["development", "web_design"],
      tags: [kitSlug, ...stack.map((s) => s.split(" ")[0])],
      pricing: null,
      pricingDetail: null,
      status: null,
      verifiedOn: null,
      verifiedKind: "none",
      source: { type: "template", label: name },
      sections: { what: [k.tagline, k.credit].filter(Boolean).join("\n\n") },
      meta: {
        stack,
        categories,
        count: entries.length,
        locked,
        galleryUrl: k.galleryUrl ?? null,
        publicGalleryUrl: k.publicGalleryUrl ?? null,
        repoUrl: k.repoUrl ?? null,
        licence: pkg.license ?? null,
        credit: k.credit ?? null,
        themeInstall: install(k.galleryUrl, "theme"),
        publicThemeInstall: install(k.publicGalleryUrl, "theme"),
      },
      warnings: [],
      ownerOnly: false,
      position: null,
      links: [],
      locked: null,
    });
  }
  return { items, notes };
}

