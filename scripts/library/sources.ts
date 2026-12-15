// Reads every source in ~/Desktop/Tools and turns it into Item records (no DB access here).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import {
  FOLDER_GROUP,
  type GroupKey,
} from "../../src/content/library/groups.ts";
import {
  bullets,
  deindent,
  humanize,
  list,
  parseWhen,
  recallFrom,
  type Section,
  slugify,
  splitFrontmatter,
  splitSections,
  str,
  stripMd,
} from "./parse/md.ts";

export type Kind =
  | "tool"
  | "repo"
  | "prompt"
  | "guide"
  | "video"
  | "book"
  | "film"
  | "game"
  | "learning_list"
  | "platform"
  | "job"
  | "kit"
  | "component"
  | "play"
  | "campaign"
  | "reel"
  | "skill";

export type Item = {
  sourcePath: string;
  slugBase: string;
  kind: Kind;
  title: string;
  recall: string | null;
  grp: GroupKey | null;
  subcategory: string | null;
  url: string | null;
  github: Record<string, string> | null;
  industries: string[];
  tags: string[];
  pricing: string | null;
  pricingDetail: string | null;
  status: string | null;
  verifiedOn: string | null;
  verifiedKind: string;
  source: Record<string, string>;
  sections: Record<string, unknown>;
  meta: Record<string, unknown>;
  warnings: string[];
  ownerOnly: boolean;
  position: number | null;
  parentPath?: string;
  /** relative .md links found in the body, resolved to Tools-relative paths */
  links: { path: string; relation: string }[];
  /** reason the item can never be public (kits only) */
  locked?: string | null;
};

export type Skipped = { path: string; reason: string };

const PRICING = new Set([
  "free_open_source",
  "free",
  "freemium",
  "paid",
  "enterprise",
  "pay_per_use",
  "free_trial_paid",
]);
const PRICING_DRIFT: Record<string, string> = {
  free_with_paid_tier: "freemium",
  free_with_unreal: "freemium",
};
const STATUS = new Set(["active", "beta", "waitlist", "research", "unknown"]);
const INDUSTRY_DRIFT: Record<string, string> = {
  filmmaking: "video_editing",
  motion_3d_vfx: "motion_design",
};

const SECTION_KEYS: [RegExp, string][] = [
  [/^what it is/i, "what"],
  [/^why it matters/i, "why"],
  [/^primary use cases/i, "use_cases"],
  [/^cross-industry/i, "cross_industry"],
  [/^when to reach/i, "when"],
  [/^strengths/i, "strengths"],
  [/^limitations/i, "limitations"],
  [/^pricing/i, "pricing"],
  [/^related tools/i, "related"],
  [/^notes/i, "notes"],
];

export function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

export const hash = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);

function verified(v: string): { on: string | null; kind: string } {
  const d = v.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;
  if (/^excel_only/.test(v)) return { on: d, kind: "excel_only" };
  if (/^excel_plus_knowledge/.test(v))
    return { on: d, kind: "excel_knowledge" };
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return { on: v, kind: "live" };
  return { on: d, kind: d ? "live" : "none" };
}

function sourceOf(excel: string, notes: string): Record<string, string> {
  if (/^instagram/i.test(excel)) {
    const reel = notes.match(/transcripts\/([A-Za-z0-9_-]{8,})\.md/)?.[1];
    return reel
      ? { type: "instagram", label: "Instagram reel", ref: reel }
      : { type: "instagram", label: "Instagram reel" };
  }
  if (/^screenshots/i.test(excel))
    return { type: "screenshots", label: excel.split("/")[0].trim() };
  return {
    type: "excel",
    label: excel ? `Excel seed · ${excel}` : "Excel seed",
  };
}

/** Collect relative .md links in markdown and resolve them against the file's folder. */
function mdLinks(
  md: string,
  fileRel: string,
): { path: string; relation: string }[] {
  const out: { path: string; relation: string }[] = [];
  for (const m of md.matchAll(/\]\(([^)\s]+\.md)(#[^)]*)?\)/g)) {
    if (/^https?:/.test(m[1])) continue;
    out.push({
      path: join(dirname(fileRel), decodeURIComponent(m[1])),
      relation: "related",
    });
  }
  return out;
}

function mapSections(sections: Section[]) {
  const out: Record<string, unknown> = {};
  const extras: Section[] = [];
  const refreshes: Section[] = [];
  const warnings: string[] = [];
  for (const s of sections) {
    if (/^refresh/i.test(s.heading)) refreshes.push(s);
    else if (/^⚠/.test(s.heading)) {
      warnings.push(
        stripMd(s.heading.replace(/^⚠\s*/, "")) +
          (s.md ? ` — ${stripMd(s.md).slice(0, 220)}` : ""),
      );
      extras.push(s);
    } else {
      const key = SECTION_KEYS.find(([re]) => re.test(s.heading))?.[1];
      if (key && !(key in out)) out[key] = s.md;
      else extras.push(s);
    }
  }
  if (typeof out.when === "string")
    Object.assign(out, { when_parsed: parseWhen(out.when) });
  if (extras.length) out.extras = extras;
  if (refreshes.length) out.refreshes = refreshes;
  return { sections: out, warnings };
}

// ---------------------------------------------------------------- Toolkit
function toolkitCard(root: string, file: string, text: string): Item {
  const rel = relative(root, file);
  const parts = rel.split("/"); // Toolkit_MD/<top>/<sub?>/<sub2?>/file.md
  const top = parts[1];
  const subs = parts.slice(2, -1);
  const { data, body: raw } = splitFrontmatter(text);
  const body = deindent(raw);
  const { preamble, sections } = splitSections(body);
  const { sections: secs, warnings } = mapSections(sections);
  const name = str(data.name) || basename(file, ".md");
  const isRepo =
    Boolean(data.github_url || data.github_stars || data.github_language) ||
    /\//.test(name) ||
    subs[0] === "GitHub_Repos";
  const pricingRaw = str(data.pricing);
  const pricing = PRICING.has(pricingRaw)
    ? pricingRaw
    : (PRICING_DRIFT[pricingRaw] ?? (pricingRaw ? "unknown" : null));
  const statusRaw = str(data.status);
  const v = verified(str(data.last_verified));
  const notes = (secs.notes as string) ?? "";
  const subLabel = subs.length ? humanize(subs[subs.length - 1]) : null;
  const github = isRepo
    ? Object.fromEntries(
        Object.entries({
          url:
            str(data.github_url) ||
            (/github\.com/.test(str(data.url)) ? str(data.url) : ""),
          stars: str(data.github_stars).replace(/[",]/g, ""),
          license: str(data.github_license),
          language: str(data.github_language),
          full_name: /\//.test(name) ? name : "",
        }).filter(([, val]) => val),
      )
    : null;
  return {
    sourcePath: rel,
    slugBase: slugify(name.includes("/") ? name.split("/").pop()! : name),
    kind: isRepo ? "repo" : "tool",
    title: name.includes("/") ? name.split("/").pop()! : name,
    recall: recallFrom(body) ?? recallFrom(preamble),
    grp: FOLDER_GROUP[top] ?? null,
    subcategory: subLabel ?? humanize(top),
    url: str(data.url) || null,
    github:
      github && Object.keys(github).length
        ? (github as Record<string, string>)
        : null,
    industries: list(data.industries)
      .map((i) => INDUSTRY_DRIFT[i] ?? i)
      .filter((i) => /^[a-z0-9_]+$/.test(i)),
    tags: list(data.tags).map((t) => t.toLowerCase()),
    pricing,
    pricingDetail: str(data.pricing_detail) || null,
    status: STATUS.has(statusRaw) ? statusRaw : statusRaw ? "unknown" : null,
    verifiedOn: v.on,
    verifiedKind: v.kind,
    source: {
      ...sourceOf(str(data.excel_category), notes),
      excel_category: str(data.excel_category),
    },
    sections: { ...secs, path: [humanize(top), ...subs.map(humanize)] },
    meta: { top, subs },
    warnings,
    ownerOnly: false,
    position: null,
    links: mdLinks(body, rel),
  };
}

// ------------------------------------------------------- Free_Learning lists
function learningList(root: string, file: string, text: string): Item[] {
  const rel = relative(root, file);
  const { data, body } = splitFrontmatter(text);
  const { preamble, sections } = splitSections(body);
  const title = str(data.name) || basename(file, ".md");
  const list: Item = {
    sourcePath: rel,
    slugBase: slugify(
      title.replace(/^Free Learning Platforms\s*[—-]\s*/i, "free-learning-"),
    ),
    kind: "learning_list",
    title: title.replace(
      /^Free Learning Platforms\s*[—-]\s*/i,
      "Free learning: ",
    ),
    recall: stripMd(preamble.split("\n\n")[0] ?? "") || null,
    grp: "learning",
    subcategory: "Free learning lists",
    url: null,
    github: null,
    industries: ["education"],
    tags: ["free-learning", "resource-list"],
    pricing: "free",
    pricingDetail: null,
    status: "active",
    verifiedOn: str(data.last_updated) || null,
    verifiedKind: "live",
    source: { type: "carousel", label: str(data.source) || "Image carousel" },
    sections: Object.fromEntries(
      sections
        .filter((s) => !/^platforms$/i.test(s.heading))
        .map((s) => [slugify(s.heading).replace(/-/g, "_"), s.md]),
    ),
    meta: { total: Number(str(data.total_entries)) || null },
    warnings: [],
    ownerOnly: false,
    position: null,
    links: [],
  };
  const out: Item[] = [list];
  const platformsMd =
    sections.find((s) => /^platforms$/i.test(s.heading))?.md ?? "";
  const blocks = platformsMd.split(/^###\s+/m).slice(1);
  blocks.forEach((b, i) => {
    const [head, ...rest] = b.split("\n");
    const name = head.replace(/^\d+\.\s*/, "").trim();
    const restMd = rest.join("\n").trim();
    const url = restMd.match(/\*\*URL:\*\*\s*(\S+)/)?.[1] ?? null;
    const desc = restMd.replace(/\*\*URL:\*\*.*\n?/, "").trim();
    const dead = /⚠|discontinued|defunct|retired|archived/i.test(
      desc.slice(0, 160),
    );
    out.push({
      sourcePath: `${rel}#${slugify(name)}`,
      slugBase: slugify(name),
      kind: "platform",
      title: name,
      recall: stripMd(desc.split(/(?<=\.)\s/)[0] ?? "").slice(0, 220) || null,
      grp: "learning",
      subcategory: list.title,
      url,
      github: null,
      industries: ["education"],
      tags: list.tags,
      pricing: "free",
      pricingDetail: null,
      status: dead ? "unknown" : "active",
      verifiedOn: list.verifiedOn,
      verifiedKind: dead ? "excel_only" : "live",
      source: list.source,
      sections: { what: desc },
      meta: { dead, n: i + 1 },
      warnings: dead
        ? [stripMd(desc.match(/⚠[^.—]*/)?.[0] ?? "Unverified or retired")]
        : [],
      ownerOnly: false,
      position: i + 1,
      parentPath: rel,
      links: [],
    });
  });
  return out;
}

// -------------------------------------------------------------------- Docs
function docNote(root: string, file: string, text: string): Item {
  const rel = relative(root, file);
  const { data, body } = splitFrontmatter(text);
  const { preamble, sections } = splitSections(body);
  const secs: Record<string, unknown> = {};
  for (const s of sections) secs[slugify(s.heading).replace(/-/g, "_")] = s.md;
  const keepMd = sections.find((s) => /keep|worth/i.test(s.heading))?.md ?? "";
  const count = (re: RegExp) => (keepMd.match(re) ?? []).length;
  const verdict = {
    keep: count(/✅/g),
    skip: count(/❌/g),
    verify: count(/⚠/g),
  };
  const toolsMd = sections.find((s) => /^tools/i.test(s.heading))?.md ?? "";
  return {
    sourcePath: rel,
    slugBase: slugify(basename(file, ".md").replace(/^[\d-]+__/, "")),
    kind: "guide",
    title: str(data.title) || basename(file, ".md"),
    recall: recallFrom(preamble) ?? recallFrom(body),
    grp: "learning",
    subcategory: humanize(rel.split("/")[1] ?? "Docs"),
    url: /^https?:/.test(str(data.source_url))
      ? str(data.source_url).split(" ")[0]
      : null,
    github: null,
    industries: ["research"],
    tags: list(data.tags),
    pricing: null,
    pricingDetail: null,
    status: str(data.status) || "distilled",
    verifiedOn: str(data.date_captured) || null,
    verifiedKind: "live",
    source: {
      type: "docs",
      label:
        [str(data.source_type), str(data.author)].filter(Boolean).join(" · ") ||
        "Document",
    },
    sections: { ...secs, sections_order: sections.map((s) => s.heading) },
    meta: {
      author: str(data.author),
      source_type: str(data.source_type),
      published: str(data.published),
      word_count: str(data.word_count),
      verdict,
      source_url: str(data.source_url),
    },
    warnings: [],
    ownerOnly: false,
    position: null,
    links: mdLinks(toolsMd + "\n" + body, rel).map((l) => ({
      ...l,
      relation: "mentions",
    })),
  };
}

// ------------------------------------------------------------- Transcripts
function videoNote(root: string, file: string, text: string): Item {
  const rel = relative(root, file);
  const { data, body } = splitFrontmatter(text);
  const { preamble, sections } = splitSections(body);
  const secs: Record<string, unknown> = {};
  for (const s of sections) secs[slugify(s.heading).replace(/-/g, "_")] = s.md;
  const url = str(data.source_url) || null;
  const yt = url?.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1] ?? null;
  return {
    sourcePath: rel,
    slugBase: slugify(basename(file, ".md").replace(/^[\d-]+__/, "")),
    kind: "video",
    title: str(data.title) || basename(file, ".md"),
    recall: recallFrom(preamble) ?? recallFrom(body),
    grp: "learning",
    subcategory: humanize(rel.split("/")[1] ?? "Videos"),
    url,
    github: null,
    industries: ["education"],
    tags: list(data.tags),
    pricing: "free",
    pricingDetail: null,
    status: str(data.status) || "queued",
    verifiedOn: str(data.date_captured) || null,
    verifiedKind: "live",
    source: { type: "youtube", label: str(data.channel) || "YouTube" },
    sections: { ...secs, sections_order: sections.map((s) => s.heading) },
    meta: {
      channel: str(data.channel),
      duration: str(data.duration),
      published: str(data.published),
      topic: str(data.topic),
      youtube: yt,
      queued: str(data.status) === "queued",
    },
    warnings: [],
    ownerOnly: false,
    position: null,
    links: mdLinks(body, rel),
  };
}

// ----------------------------------------------------------------- Prompts
const CAREER_CHAIN = [
  "12",
  "13",
  "14",
  "16",
  "17",
  "18",
  "19",
  "15",
  "20",
  "21",
  "22",
  "23",
];
function promptFile(root: string, file: string, text: string): Item {
  const rel = relative(root, file);
  const group = rel.split("/")[1];
  const num = basename(file).match(/^(\d+)/)?.[1] ?? "";
  const h1 = text.match(/^#\s+(.+)$/m)?.[1] ?? basename(file, ".md");
  const [title, strength] = h1.split(/\s+—\s+/);
  const field = (k: string) =>
    text.match(new RegExp(`\\*\\*${k}:\\*\\*\\s*(.+)`))?.[1]?.trim() ?? "";
  const { sections } = splitSections(text);
  const secs: Record<string, string> = {};
  for (const s of sections) secs[slugify(s.heading).replace(/-/g, "_")] = s.md;
  const promptSec = sections.find((s) => /^prompt/i.test(s.heading))?.md ?? "";
  const blocks = [...promptSec.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map((m) =>
    m[1].trim(),
  );
  const promptText = blocks.length ? blocks : [promptSec];
  const placeholders = [
    ...new Set(promptText.join("\n").match(/\[[A-Z0-9][^\]\n]{0,60}\]/g) ?? []),
  ];
  const models = field("Model fit")
    .split(/[,/—]|\band\b/)
    .map((m) => m.replace(/\(.*?\)/g, "").trim())
    .filter((m) => m && m.length < 40);
  return {
    sourcePath: rel,
    slugBase: slugify(title),
    kind: "prompt",
    title: title.trim(),
    recall: field("Best for") || strength || null,
    grp:
      group === "career" ? "career" : group === "writing" ? "learning" : "ai",
    subcategory: humanize(group),
    url: null,
    github: null,
    industries: [],
    tags: [group, "prompt"],
    pricing: null,
    pricingDetail: null,
    status: "active",
    verifiedOn: null,
    verifiedKind: "none",
    source: { type: "prompts", label: "Prompt library" },
    sections: { ...secs },
    meta: {
      number: num,
      group,
      strength: strength ?? "",
      category: field("Category"),
      best_for: field("Best for"),
      model_fit: field("Model fit"),
      when: field("When in the workflow"),
      models,
      prompts: promptText,
      placeholders,
    },
    warnings: [],
    ownerOnly: false,
    position:
      group === "career"
        ? CAREER_CHAIN.indexOf(num) + 1 || 99
        : Number(num) || null,
    links: [],
  };
}

// ------------------------------------------------------------------- Books
function books(root: string, file: string, text: string): Item[] {
  const rel = relative(root, file);
  return text
    .split(/^###\s+/m)
    .slice(1)
    .map((b, i) => {
      const [head, ...rest] = b.split("\n");
      const m = head.match(/^\d+\.\s*(.+?)\s*\((\d{4})\)\s*[—-]\s*(.+)$/);
      const title = m?.[1] ?? head.replace(/^\d+\.\s*/, "");
      const f = (k: string) =>
        rest
          .join("\n")
          .match(new RegExp(`\\*\\*${k}:\\*\\*\\s*(.+)`))?.[1]
          ?.trim() ?? "";
      return {
        sourcePath: `${rel}#${slugify(title)}`,
        slugBase: slugify(title),
        kind: "book" as Kind,
        title,
        recall: stripMd(f("One-liner")) || null,
        grp: "learning" as GroupKey,
        subcategory: "Books",
        url: null,
        github: null,
        industries: ["education"],
        tags: [slugify(f("Type"))],
        pricing: null,
        pricingDetail: null,
        status: "active",
        verifiedOn: null,
        verifiedKind: "none",
        source: { type: "reading_list", label: "Reading list" },
        sections: { what: f("One-liner"), why: f("Why it matters") },
        meta: {
          author: m?.[3]?.trim() ?? "",
          year: m?.[2] ?? "",
          type: f("Type"),
        },
        warnings: [],
        ownerOnly: false,
        position: i + 1,
        links: mdLinks(rest.join("\n"), rel),
      };
    });
}

// ------------------------------------------------------------------- Films
const GENRES: [RegExp, string][] = [
  [/rom|love|romance/i, "Romance"],
  [/comed/i, "Comedy"],
  [/crime|drug|gangster|heist|narco|cartel/i, "Crime"],
  [/action|martial|kung|spy|espionage|thriller/i, "Action & thriller"],
  [/sport|baseball|football|dance|racing/i, "Sports & dance"],
  [/war|military|wwi|wwii/i, "War"],
  [/western|neo-western/i, "Western"],
  [/horror|zombie|creature/i, "Horror"],
  [/anim|anime/i, "Animation & anime"],
  [/korean|chinese|hong kong|japanese|indian|thai/i, "Asian cinema"],
  [/drama|biograph|true story/i, "Drama"],
  [/series|tv/i, "Series"],
];
function films(
  root: string,
  file: string,
  text: string,
): { items: Item[]; analysis: string } {
  const rel = relative(root, file);
  const { body } = splitFrontmatter(text);
  const { sections } = splitSections(body);
  const analysis = sections
    .filter((s) => /aggregate|hygiene|patterns/i.test(s.heading))
    .map((s) => `## ${s.heading}\n${s.md}`)
    .join("\n\n");
  const items: Item[] = [];
  let batch = "Films & series";
  for (const s of sections) {
    if (
      !/films|series|batch|games|20\d\d-\d\d-\d\d/i.test(s.heading) ||
      /aggregate|hygiene|patterns/i.test(s.heading)
    )
      continue;
    batch = s.heading;
    for (const b of s.md.split(/^###\s+/m).slice(1)) {
      const [head, ...rest] = b.split("\n");
      const restMd = rest.join("\n");
      const isGame = /^G\d+\./.test(head);
      const num = head.match(/^(G?\d+)\./)?.[1] ?? "";
      const clean = head
        .replace(/^G?\d+\.\s*/, "")
        .replace(/⚠/g, "")
        .trim();
      const tm = clean.match(/^(.+?)\s*\(([^)]*\d{4}[^)]*)\)/);
      const title = (tm?.[1] ?? clean.split(" — ")[0]).trim();
      const f = (k: string) =>
        restMd.match(new RegExp(`\\*\\*${k}s?:\\*\\*\\s*(.+)`))?.[1]?.trim() ??
        "";
      const type = f("Type");
      const genres = [
        ...new Set(GENRES.filter(([re]) => re.test(type)).map(([, g]) => g)),
      ];
      const verify = /⚠|verify with user/i.test(head + restMd);
      items.push({
        sourcePath: `${rel}#${num}`,
        slugBase: slugify(title),
        kind: isGame ? "game" : "film",
        title,
        recall: stripMd(f("One-liner")) || null,
        grp: "learning",
        subcategory: isGame ? "Games" : "Films",
        url: null,
        github: null,
        industries: [],
        tags: genres.map(slugify),
        pricing: null,
        pricingDetail: null,
        status: "active",
        verifiedOn: null,
        verifiedKind: "none",
        source: { type: "watchlist", label: `Watchlist · ${batch}` },
        sections: {
          what: f("One-liner"),
          why: f("Why it lands"),
          note: f("Note"),
        },
        meta: {
          number: num,
          year: tm?.[2] ?? "",
          type,
          director: f("Director"),
          lead: f("Lead"),
          genres,
          verify,
          batch,
        },
        warnings: verify ? ["Title uncertain — verify"] : [],
        ownerOnly: true,
        position: Number(num.replace("G", "")) || null,
        links: [],
      });
    }
  }
  return { items, analysis };
}

// -------------------------------------------------------------------- Jobs
const JOB_STATUS: [RegExp, string][] = [
  [/✅/, "open"],
  [/📋/, "parsed"],
  [/❌/, "closed"],
  [/❓/, "unknown"],
];
function jobs(
  root: string,
  file: string,
  text: string,
): { items: Item[]; notes: string } {
  const rel = relative(root, file);
  const { body } = splitFrontmatter(text);
  const { sections } = splitSections(body);
  const tracker = sections.find((s) => /^tracker/i.test(s.heading))?.md ?? "";
  const items: Item[] = [];
  for (const line of tracker.split("\n")) {
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length < 8 || !/^\d+$/.test(cells[0])) continue;
    const [n, company, role, location, ats, pay, statusCell, linkCell] = cells;
    const url = linkCell.match(/\((https?:[^)]+)\)/)?.[1] ?? null;
    const st = JOB_STATUS.find(([re]) => re.test(statusCell))?.[1] ?? "unknown";
    const roleClean = stripMd(role).replace(/^\(|\)$/g, "");
    items.push({
      sourcePath: `${rel}#${n}`,
      slugBase: slugify(`job-${n}-${company}`),
      kind: "job",
      title: company,
      recall: roleClean,
      grp: "career",
      subcategory: "Job tracker",
      url,
      github: null,
      industries: ["career"],
      tags: [],
      pricing: null,
      pricingDetail: null,
      status: st,
      verifiedOn: "2026-08-24",
      verifiedKind: "live",
      source: { type: "tracker", label: "Job tracker" },
      sections: {},
      meta: {
        number: Number(n),
        role: roleClean,
        location: stripMd(location),
        ats: stripMd(ats),
        pay: stripMd(pay),
        job_status: st,
      },
      warnings: [],
      ownerOnly: true,
      position: Number(n),
      links: [],
    });
  }
  const notes = sections
    .filter((s) => !/^tracker/i.test(s.heading))
    .map((s) => `## ${s.heading}\n${s.md}`)
    .join("\n\n");
  return { items, notes };
}

// ------------------------------------------------------------------ driver
export function readAll(toolsDir: string) {
  const items: Item[] = [];
  const skipped: Skipped[] = [];
  const notes: Record<string, string> = {};
  for (const file of walk(toolsDir)) {
    const rel = relative(toolsDir, file);
    const top = rel.split("/")[0];
    const name = basename(file);
    if (top === "linear_regression_model" || top === ".claude") {
      if (rel === "linear_regression_model/README.md")
        skipped.push({
          path: top + "/",
          reason: "code project (belongs in /work)",
        });
      continue;
    }
    if (!name.endsWith(".md")) {
      skipped.push({ path: rel, reason: "not markdown" });
      continue;
    }
    const text = readFileSync(file, "utf8");
    try {
      if (top === "Toolkit_MD") {
        if (rel.includes("/_staging/")) {
          skipped.push({ path: rel, reason: "build tooling" });
          continue;
        }
        if (/^_(TEMPLATE|INDEX_)/.test(name)) {
          skipped.push({ path: rel, reason: "template/generated index" });
          continue;
        }
        if (name === "README.md") {
          notes.toolkit_readme = text;
          skipped.push({ path: rel, reason: "stored as note" });
          continue;
        }
        if (name === "_UNRESOLVED.md") {
          notes.unresolved = text;
          skipped.push({ path: rel, reason: "stored as note" });
          continue;
        }
        if (/^Free_Learning_/.test(name))
          items.push(...learningList(toolsDir, file, text));
        else items.push(toolkitCard(toolsDir, file, text));
      } else if (top === "Docs_MD" || top === "Transcripts_MD") {
        if (name === "README.md" || name === "_TEMPLATE.md") {
          notes[`${top}_${name}`] = text;
          skipped.push({
            path: rel,
            reason: "index/template (stored as note)",
          });
          continue;
        }
        items.push(
          top === "Docs_MD"
            ? docNote(toolsDir, file, text)
            : videoNote(toolsDir, file, text),
        );
      } else if (top === "Prompts_MD") {
        if (name === "00-README.md") {
          notes.prompts_readme = text;
          skipped.push({ path: rel, reason: "index (stored as note)" });
          continue;
        }
        items.push(promptFile(toolsDir, file, text));
      } else if (top === "Books_MD") items.push(...books(toolsDir, file, text));
      else if (top === "Movies_MD") {
        const r = films(toolsDir, file, text);
        items.push(...r.items);
        notes.films = r.analysis;
      } else if (top === "JobApplications_MD") {
        const r = jobs(toolsDir, file, text);
        items.push(...r.items);
        notes.jobs = r.notes;
      } else skipped.push({ path: rel, reason: "unknown folder" });
    } catch (e) {
      skipped.push({
        path: rel,
        reason: `parse error: ${(e as Error).message}`,
      });
    }
  }
  return { items, skipped, notes };
}

export { bullets };
