# Skills: every skill independent, in the Library, and in the combinations map

> **Status (2026-12-15): implemented.** 1,314 skills + 16 packs in the Library; 1,287 independent (I1–I6); every skill placed on an outcome route (C7 = 0); 234 portable rewrites, 2 own skills rebuilt; 215 play-stage skill links. Open: 27 skills keep their product-tied text (the rewrite pass for that batch was refused by safety filters, `meta.portableNote` says so) and show on `/library/coverage` as C8/C9.

> Plan only. Nothing is built until you say go. Written 2026-12-15. Builds on KITS_PLAN (visibility, locks), PLAYS_PLAN (plays, moves) and COMBINATIONS_PLAN (artifacts, outcomes, routes, coverage).
> Source: `~/Desktop/Coding/Skills`. Once synced, the database is the record (like Tools and Template1): the folder can disappear afterwards.

---

## 0. What is there (measured, not guessed)

| Collection | Skills | Format | Licence | Notes |
|---|---|---|---|---|
| `antigravity-awesome-skills` (git: sickn33, v8.10.0) | 1,316 folders (catalog says 1,328) | `SKILL.md` + front-matter (`name, description, risk, source, date_added`, some `tools/allowed-tools/metadata/license`) | MIT code, CC BY 4.0 content; each skill names its own `source` | 308 have extra files, 148 ship scripts/references; median 7 KB, p90 15 KB. `risk`: 1,007 unknown, 272 safe, 13 none, **10 critical, 2 offensive**. Catalog: 9 categories, 11 bundles, 5 workflows |
| `Claude Skills/Marketing` (git: coreyhaines31/marketingskills) | 33 | `SKILL.md` + `references/`, `evals/` | MIT | **All 33 also exist inside antigravity** (older copies) |
| `nanobana to jason` | 1 | `SKILL.md` + 2 Python scripts + 2 references | yours | Structured-JSON image prompting; written for the `generate_image` tool / Nano Banana 2; scripts call the KIE API |
| `video to website skill` | 1 (2 files) | plain markdown, front-matter in one | yours | Video → scroll-driven GSAP site; second file is a frontend design guide |

**Total after de-duplication: 1,318 unique skills** (1,316 + 33 − 33 duplicates + 2 of yours).

### How "tied to one tool" they really are (text scan)

| Signal in the text | Skills |
|---|---|
| mentions MCP | 173 |
| mentions Cursor / Gemini / Codex / Antigravity / Claude Code by name | 128 / 103 / 76 / 65 / 48 |
| needs Composio / Rube (a hosted tool-calling service) | 75–77 |
| calls a specific tool by name (`generate_image`, Nano Banana, KIE API) | ≥ 5 |
| uses `/skill` or `@skill` invocation syntax | 87 |

**Pushback, in one line:** the format is already independent. `SKILL.md` is the same open format that Claude Code, Antigravity, Gemini CLI, Codex, Cursor, Kiro and OpenCode all read; only the install folder differs. So "make every skill independent" does **not** mean rewriting 1,318 skills. It means:
1. **install anywhere**: per-tool install paths and commands, generated, for every skill;
2. **rewrite only the coupled ones** (about 250 whose text assumes one tool, MCP server, Composio or a named model) into a *portable core* plus *adapters*;
3. **break the multi-skill packs apart**: bundles, workflows and your two pasted skills each become standalone items that still know what they came from.

---

## 1. What "independent" means here (the definition used to check it)

A skill is **independent** when all of these hold:

| # | Rule | Checked by |
|---|---|---|
| I1 | Its core instructions name **capabilities**, not products ("an image model", "a coding agent with a shell", "a browser tool"), except in its Adapters section | scan: product names outside `## Adapters` = 0 |
| I2 | It runs with **no other skill installed** (references to other skills become "see also" links, never required steps) | scan for `@other-skill`/`/other-skill` as required steps |
| I3 | Every file it needs ships with it (references, scripts, assets) | closure check: every relative link resolves inside the skill |
| I4 | Secrets are never inside it; scripts read keys from the environment and say which | scan for key-shaped strings; scripts reviewed |
| I5 | It has an install recipe for every target in §3 and a copy-paste version for plain chat apps | generated, per skill |
| I6 | It keeps its origin: source repo, author, licence, original text (for diff/upstream updates) | stored in meta |

---

## 2. Data model

### Migration `0006_skills.sql`
- `alter type item_kind add value 'skill'`
- `create table item_files (item_id bigint references items on delete cascade, path text, body text, bytes int, primary key (item_id, path))`: references, scripts, evals and assets travel with the skill (text only; binary assets > 1 MB stored as a note with their size, not their bytes)
- ~~`skill_adapters` table~~ dropped: install commands per target are generated at render from `TARGETS` (`src/lib/library/skillpack.ts`), nothing to store
- indexes: `items (kind) where kind = 'skill'` already covered by `items_kind`

### A skill item
| Field | Value |
|---|---|
| `kind` | `skill` |
| `source_path` | `skills/<collection>/<name>` (e.g. `skills/antigravity/3d-web-experience`, `skills/marketing/programmatic-seo`, `skills/own/nano-banana-json`) |
| `slug` | `skill-<name>` (no clash with tool slugs such as `skills`, `blender-skills`) |
| `grp` / `subcategory` | `ai` / mapped from catalog category + our shelf (§4) |
| `sections` | `what` (description), `core` (portable instructions), `original` (untouched upstream text), `adapters` summary |
| `meta` | `collection, upstream (git url + commit), author, licence, source, risk, category, bundles[], workflows[], triggers[], tools[] (declared), coupling[] (§5.1), worksWith[] (tool slugs it drives), language, files, independence {I1..I6: bool}` |
| `locked` | set for `risk: critical/offensive`, unknown licence, or content that targets people (never public) |
| `owner_only` | true for `critical/offensive` (they stay in your Library as reference, never shown to guests) |

The existing `kit`/`component` pattern (visibility switch, `locked` reason, public guard in `public.ts`) is reused unchanged.

---

## 3. Targets (adapters generated for every skill)

| Target | Install path | How it's invoked | Adapter output |
|---|---|---|---|
| Claude Code | `~/.claude/skills/<name>/` (or `.claude/skills/`) | `/name` or automatic by description | the skill folder as-is |
| Antigravity | `~/.gemini/antigravity/skills/<name>/` · workspace `.agent/skills/` | Agent Mode: "use name" | folder as-is |
| Gemini CLI | `.gemini/skills/<name>/` | "use name" | folder as-is |
| Codex CLI | `.codex/skills/<name>/` | "use name" | folder as-is |
| Cursor | `.cursor/skills/<name>/` | `@name` | folder as-is |
| Kiro | `~/.kiro/skills/<name>/` | automatic | folder as-is |
| OpenCode | `.agents/skills/<name>/` | `opencode run @name` | folder as-is |
| **Plain chat** (Gemini app / Nano Banana, ChatGPT, Claude.ai without skills) | n/a | paste | one flattened prompt: core + references inlined, tool steps rewritten as "ask me to…" |
| **Image models** (Nano Banana, GPT-image, Flux, Midjourney) for image skills only | n/a | paste | the JSON schema version (Nano Banana, GPT-image) and a flattened text version (Flux, Midjourney) |

Per skill the Library shows: one copy-line per target (`mkdir -p … && curl …/raw > SKILL.md` for public ones, or "Download folder" for private ones), plus the flattened prompt with a copy button (reusing `PromptBlock`).

---

## 4. Ingest (`scripts/library/skills.ts`, called by the sync)

1. `SKILLS_DIR` (default `~/Desktop/Coding/Skills`); absent → skipped, existing skills kept (same guard as Tools/kits/reels).
2. Read antigravity `skills/*/SKILL.md` + every file in the folder; read `data/catalog.json` (category, tags, triggers), `bundles.json`, `workflows.json`.
3. Read Marketing `skills/*`: **these win over the antigravity copies of the same name** (upstream author, newer); the antigravity copy is recorded in `meta.alsoIn`.
4. Read your two skills: `nano-banana-json` (SKILL.md + `generate_kie.py`, `get_kie_image.py`, `gemini.md`, `master_prompt_reference.md`) and `video-to-website` (`video to website.md` as core, `fronted design.md` as a reference file).
5. Record upstream commit (`git -C … rev-parse HEAD`) so a later `git pull` + sync shows what changed (`content_hash` already does the per-item diff).
6. Shelf mapping (catalog category → Library subcategory): `development → Dev skills`, `data-ai → AI & data skills`, `security → Security skills`, `infrastructure → Infra skills`, `architecture → Architecture skills`, `workflow → Workflow skills`, `business → Business skills`, `testing → Testing skills`, `general → by keyword` (marketing/design/writing/…); Marketing → `Marketing skills`.
7. Tests (`skills.test.ts`): front-matter parse incl. quoted/multiline descriptions, duplicate resolution, file closure, slug uniqueness, risk → lock.

---

## 5. Making them independent

### 5.1 Classify (code, no agents)
Each skill gets `coupling[]` from a scan: `mcp`, `composio`, `tool:<name>` (named product/model/tool call), `invocation` (`/x`, `@x` syntax), `scripts` (ships code), `needs-skill:<other>`, `none`. Expected: ~1,050 `none`/invocation-only (adapters only), ~250 coupled.

### 5.2 Portable core (agents, only for coupled skills)
A rewrite workflow (one agent per ~25 coupled skills, ~10 agents + 2 verifiers) produces for each:
- `core`: the same steps with product names replaced by capabilities; MCP/Composio calls described as "a tool that can do X (e.g. …)"; nothing removed that the skill needs;
- `## Adapters` section: per target/tool, the exact original wiring (MCP server name, Composio toolkit, model name) so nothing is lost;
- `I1–I6` self-report; a verifier diffs `core` vs `original` and fails any skill that lost a step.
Originals are always kept in `sections.original`; the core never overwrites upstream files on disk.

### 5.3 Your two skills, done by hand (signature quality)
- **Nano Banana JSON → "Structured image prompting"**: the JSON schema becomes model-neutral; adapters for Nano Banana 2 (Gemini app/API), GPT-image, Flux (flattened), Midjourney (flattened + params); the KIE scripts become an optional adapter that reads `KIE_API_KEY` from the environment (I4).
- **Video to website**: core = frame extraction → canvas scroll → GSAP choreography; adapters for Claude Code / Antigravity (agent runs ffmpeg) and for chat apps (step list + code blocks); the frontend design guide ships as `references/frontend-design.md`.

### 5.4 Bundles and workflows broken apart
The 11 bundles and 5 workflows become **campaign-like items** (`kind: campaign`, `meta.skills[]`) linking to standalone skills; no skill depends on its bundle (I2).

---

## 6. Into the combinations map (what you already built)

| Piece | Change |
|---|---|
| Capability profiles | Each skill gets edges in the same artifact vocabulary (e.g. `programmatic-seo: site>page, dataset>page`; `nano-banana-json: idea>prompt, prompt>image`; `video-to-website: clip>page`). Research workflow reads the skill text (no web needed: the skill *is* the source) → `researched.ts` gains skills; basis `card`. |
| `worksWith` | Which tools a skill drives (e.g. structured image prompting → Higgsfield, Google Flow, Nano Banana; 3d-web-experience → three.js, R3F, Spline). Makes **skill + tool pairs** explicit. |
| Outcome routes | Each step shows **tools** and, under them, **skills that do the same step** ("do it with an agent"). Combinations count tool × skill choices separately, so the headline number stays honest. |
| Builder (`/library/combine`) | You can add skills as well as tools; a step counts as covered if a picked tool *or* a picked skill with a target you use can do it. |
| Plays | `PlayStage.skills?: string[]`; the 67 plays get matching skills added (workflow), e.g. "Hardened release" → security-audit skills; "Programmatic SEO" stages → marketing skills. |
| Tool pages | "Skills that drive this tool" section (from `worksWith`). |
| Coverage | **C7** every skill placed in ≥1 outcome step · **C8** every skill independent (I1–I6 all true) · **C9** every skill has ≥1 adapter per target · shown on `/library/coverage`. |

---

## 7. Pages

| Page | What it does |
|---|---|
| `/library/skills` | All skills by shelf; filters: collection, category, bundle, target, coupling (portable / adapted), risk, language; search uses the existing search (skills added to the index) |
| `/library/t/<skill>` | Description · **Use it in…** (tabs per target with copy-line, + flattened prompt) · core instructions (rendered) · adapters · files (with view/copy) · works with (tools) · slots into (outcomes) · origin (repo, author, licence, upstream link, "changed upstream since last sync") · visibility switch (locked ones explain why) |
| `/library/skills/bundles` | The 11 bundles and 5 workflows as packs of standalone skills; "install all for <target>" shows one script |
| `/library/export/skill/<slug>?target=` | Owner/guest download: the folder for a target as a single `.tar` (Node's zlib + a 40-line tar writer: no new dependency), or `?flat=1` for the one-file prompt |
| `/toolkit` + `/toolkit/<skill>` (public) | Only skills you switch public and that aren't locked; raw `SKILL.md` at `/toolkit/<skill>/raw` so any agent can fetch it (`curl … > SKILL.md`): this is the "decentralised" part: each public skill is a standalone, fetchable URL with its licence and credit |
| `/toolkit/skills.txt` | Plain-text index of public skills (name, one line, raw URL) for agents to discover them |

---

## 8. Build phases (each with its acceptance check)

| Phase | Work | Done when |
|---|---|---|
| 1 | Migration 0006, `skills.ts` ingest, de-dupe, locks, tests | sync shows 1,318 skills, 0 duplicate slugs, 12 locked, tests pass |
| 2 | Coupling scan + generated adapters for every target | every skill has 8 adapter rows; I3/I5/I6 true for all |
| 3 | Your two skills rewritten by hand (§5.3) | both pass I1–I6; Nano Banana adapters for 4 image models |
| 4 | **Workflow:** portable cores for the ~250 coupled skills + verifier | I1, I2, I4 true for all; verifier finds 0 lost steps |
| 5 | **Workflow:** capability profiles + `worksWith` for all skills | C7 = 0 unplaced |
| 6 | Combinations integration: route steps, builder, plays get skills, tool pages | build passes; outcome pages list skills per step |
| 7 | Pages: skills, skill detail, bundles, export (tar/flat), public raw + skills.txt | signed-in + public page check; tar opens and installs in `~/.claude/skills` |
| 8 | Final coverage run | C1–C9 all zero; report |

Agents: phase 4 ~12, phase 5 ~10 (same size as the last research run). Everything else is normal code.

---

## 9. Decisions to confirm at go

1. **Locked by default:** the 10 `critical` + 2 `offensive` skills (e.g. metasploit-framework, active-directory-attacks, cred-omega) stay owner-only and can never be made public.
2. **Duplicates:** Marketing versions win over the antigravity copies.
3. **Non-English skills** (e.g. the `andruia` and `advogado-*` ones) are kept and tagged by language, not translated. Translation would be an extra phase.
4. **Public skills carry credit:** author, source repo and licence on every public skill page and in the raw file's header (MIT / CC BY 4.0 require it).
5. **Upstream updates:** you run `git pull` in the two repos when you want; the next sync shows what changed. No automatic pulling.
6. **Run mode:** workflow (phases 4–5, about 22 agents) or sequential.
