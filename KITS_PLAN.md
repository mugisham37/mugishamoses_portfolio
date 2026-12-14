# Kits: reusable building blocks inside the portfolio

> Built 2026-12-14. Decisions below; §4.2 "Built with" case-study chips and the header nav link were not built (footer link only).
> Source analysed: `~/Desktop/Coding/Development/Template/Template1`.

---

## 1. What Template1 actually is

| Fact               | Detail                                                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Origin             | Extracted from **Dub** (github.com/dubinc/dub). Every backend call removed; components are props-only with demo data.                                                                                                         |
| Licence            | **AGPL-3.0-or-later** (inherited from Dub).                                                                                                                                                                                   |
| Stack              | Next 15.5, React 19.1, **Tailwind 3**, Radix, cva, motion, visx, tiptap, cmdk, sonner, vaul. pnpm. ~60 deps.                                                                                                                  |
| Run                | `pnpm dev` → gallery at `localhost:3456` (overview + `/docs/<slug>` per component).                                                                                                                                           |
| Size               | 254 registry items: 1 theme, 37 `ui`, 131 `component`, 85 `block`. ~166 documented gallery entries. 334 icon files. `public/` is 123 MB (mostly dub.co marketing images).                                                     |
| Layers             | `styles/ + tailwind.preset.ts + lib + hooks` → `icons` → `ui` → `composed / charts / effects` → `blocks/<area>` and `marketing/{atoms,molecules,organisms,templates}`. Imports flow downward only (`COMPONENT_STANDARDS.md`). |
| Gallery categories | Foundations, Primitives, Overlays, Forms, Pickers, Data display, Data table & filters, Charts, Feedback, Layout & effects, Blocks, Marketing, Pages.                                                                          |
| Reuse paths        | A: copy the files listed per item. B: `npx shadcn add http://localhost:3456/r/<name>.json` (`public/r/*.json` inline every local file). C: ask Claude to copy by name using `registry.json`.                                  |
| Theme              | Semantic CSS variables (`--bg-default`, `--content-emphasis`, `--border-subtle` …), light + `.dark`.                                                                                                                          |
| Marketing          | `components/marketing/*` + `app/(marketing)/{landing,pricing,customers,enterprise,about}`: **pixel-identical rebuilds of dub.co**, with Dub's copy and images (`MARKETING_GUIDE.md`).                                         |

Metadata available without running anything:

- `registry.json`: `name`, `type`, `dependencies`, `files` (no descriptions).
- `demo/registry/*.tsx`: `slug`, `name`, `category`, `description`, `files` as literal strings → parseable with a small regex parser, same as the Tools markdown parser.

## 2. Decisions (and why)

1. **Do not copy Template1's code into the portfolio.** Different Next (15 vs 16), Tailwind (3 vs 4), ~60 deps, 123 MB of assets. Merging would break the portfolio's design system and build. Each template **stays its own repo and its own gallery**. The portfolio stores the **catalogue** (what exists, what it's for, how to pull it in, a picture), not the code.
2. **Kits are Library items, not a new system.** The Library already has sync, Postgres, search, detail pages, images, owner actions and roles. We add two kinds (`kit`, `component`) and one column (`visibility`). Everything else comes for free and stays consistent as you add Template2, Template3 …
3. **Private by default, public by switch.** Every item (kit, component, and also existing tools/repos) gets `visibility: private | public`. Public items appear on a new public page. Private ones stay in the vault.
4. **Dub-cloned marketing items are locked private.** They reproduce dub.co's brand, copy and images; showing them publicly would present another company's site as your work. The sync marks them `locked`; the switch is disabled with the reason shown.
5. **AGPL is honoured on anything public.** A public kit page shows the licence, "derived from Dub" credit, and a source link (when the repo is public). Private use needs nothing.
6. **No live code on the public site.** Visitors see screenshots and descriptions; if you deploy a template's gallery somewhere, the kit page links to it. No iframes of local servers, no arbitrary source serving.

## 3. The model

### 3.1 Kit manifest (optional `kit.json` in each template root)

Inferred when absent: name from folder, stack from `package.json`, licence from `package.json.license`.

```json
{
  "name": "Template1",
  "tagline": "Product UI system: app shell, tables, filters, charts, auth, modals",
  "theme": "neutral, light + dark, semantic tokens",
  "accent": "cyan",
  "repoUrl": null,
  "galleryUrl": "http://localhost:3456",
  "publicGalleryUrl": null,
  "credit": "Derived from Dub (AGPL-3.0)",
  "lockPrivate": ["components/marketing/", "app/(marketing)/"],
  "usedIn": ["ledger"]
}
```

`usedIn` links a kit to portfolio projects (`content/projects.ts` slugs), so a case study can say "built with Template1" and the kit page can list the projects that used it.

### 3.2 Database (migration `0003_kits.sql`)

- `item_kind` += `'kit'`, `'component'`.
- `items.visibility text not null default 'private' check (visibility in ('private','public'))`.
- `items.locked text` (reason; null = switchable).
- `items.meta jsonb` already-style field for kit data: `kitSlug`, `registryType`, `layer`, `area`, `dependencies[]`, `files[]`, `installCmd`, `docsPath`, `stack`, `licence`.
- `links` reused: component → kit (`part_of`), component → component (`uses`, from import graph in `files`), kit → project (`used_in`).
- Index `items(visibility)`.

### 3.3 Sync (`scripts/library/kits.ts`, called from `library:sync`)

- Env `TEMPLATES_DIR` (default `~/Desktop/Coding/Development/Template`). Every subfolder with `registry.json` is a kit.
- One `kit` item per template; one `component` item per registry entry. Description/category from the demo-registry parser; fallback: humanised name + layer.
- Group: new Library group **"Kits"** (accent lilac); subcategory = gallery category.
- Install command: `npx shadcn@latest add <galleryUrl>/r/<name>.json` + "copy files" list.
- Removals reuse the existing removal flow. `visibility` and `locked` are never overwritten by a re-sync except to **force** `private` when a path matches `lockPrivate`.
- Tests next to the existing ones: demo-registry parser, lock matching, kit inference.

### 3.4 Pictures (`library:images --kits`)

When the gallery is running, Playwright shoots `/<docsPath>` for each component (light, 1280px; the `--shots` path already exists). Stored in `images` like everything else. No gallery running → a generated cover (kit accent + name), the existing `Cover` atom.

## 4. Where it lives in the experience

### 4.1 Inside (Library, owner + invited guests)

| Route                           | Screen                                                                                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/library/kits`                 | All kits as large door tiles (name, tagline, stack, counts by layer, accent, visibility pill, "used in" projects).                                                                                                  |
| `/library/kits/[kit]`           | Kit home: layer tree (Foundations → UI → Composed → Blocks → Marketing), filters by gallery category, grid/list/table (reuse browse), setup block (theme install first), licence/credit, bulk visibility per layer. |
| `/library/t/[slug]` (existing)  | Component detail gains a **Use it** panel: install command (copy), files list, npm deps (copy as one `pnpm add` line), "uses" / "used by" links, open-in-gallery link, and the visibility switch.                   |
| `/library/do/[task]` (existing) | Tasks can now point at components (e.g. "Build an admin dashboard" → app-shell, table, filter, stat-card).                                                                                                          |
| ⌘K search                       | Components are searchable like any item (`"date picker"` finds `smart-datetime-picker`).                                                                                                                            |
| Home                            | A "Kits" door tile; "recently synced components".                                                                                                                                                                   |

### 4.2 Outside (public portfolio)

| Route             | Screen                                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/toolkit`        | **Public toolkit**: everything you switched public, grouped: Kits · Components · Tools I use · Repos. Screenshots, one-line recall, stack chips, licence. No notes, ratings, flags or private fields ever selected. |
| `/toolkit/[slug]` | Public detail: picture, description, install snippet (only if the kit has a public gallery/repo), credit + licence, "used in" case studies.                                                                         |
| Header/footer     | "Toolkit" link appears **only** when at least one item is public (count in nav, like "Work 6").                                                                                                                     |
| `/work/[slug]`    | Case study gets "Built with" chips linking to public kits/components.                                                                                                                                               |
| SEO               | `/toolkit` in sitemap/robots only when non-empty; private items are never rendered, prefetched or bundled.                                                                                                          |

Styled in the portfolio's own language (black stage, Instrument Serif headings, DM Mono labels, accent per kit) — the template's own look only appears inside its screenshots.

### 4.3 The switch

- Server action `setVisibility(itemIds[], 'public'|'private')`, owner only, refuses locked items, revalidates `/toolkit`.
- Available on: item detail, kit page (per layer / whole kit), browse table (multi-select via existing `selection` pattern), and a `/library/attention` row for "public items with no picture".
- Public queries go through one function `publicItems()` in `lib/library/public.ts` that selects an explicit column list (`where visibility='public' and locked is null`) — the only door the outside uses.

## 5. Growing it (Template2, 3 …)

Drop a new template folder with `registry.json` (+ optional `kit.json`) → `npm run library:sync` → it appears privately. Same standards file applies. A future `npm run library:kit -- new <name>` could scaffold a template from Template1's skeleton (theme, registry script, gallery, standards) — out of scope until a second template exists.

## 6. Build order (when you say go)

1. Migration 0003 + `pure`/parser changes + tests.
2. `kits.ts` sync source + Kits group + lock rules; run on Template1.
3. Images `--kits` screenshots.
4. Library screens: kits index, kit page, "Use it" panel, switch, bulk switch.
5. Public `publicItems()`, `/toolkit`, `/toolkit/[slug]`, conditional nav/sitemap, case-study chips.
6. Optional `kit.json` for Template1 (name, tagline, accent, lockPrivate) — lives in Template1, one small file.
7. Verify: sync counts (254 items, marketing locked), public page shows nothing until switched, guest/visitor never sees private fields, `npm run build` + `library:test` pass.

## 7. Not doing (unless asked)

- Running template galleries inside the portfolio or serving their source from it.
- Converting Template1 to Tailwind 4 / Next 16.
- A public component playground.
- Publishing anything Dub-branded.
