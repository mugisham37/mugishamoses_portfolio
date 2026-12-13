# Library Build Plan: from designs to a working private Library

> Companion to `LIBRARY_PLAN.md` (behaviour) and `LIBRARY_DESIGN_PROMPT_PLAN.md` (design method).
> Designs: `Inspiration/moodboards/D12–D28` (copied into `Inspiration/prompts/prompt-lib-*/RESULT-LIBn.png`).
> Data: **everything** in `~/Desktop/Tools` (except the code project and settings, §3.9).
> Same method as `BUILD_PLAN.md`: atoms → molecules → organisms → sections → routes. One phase at a time; each phase ends with a self-review loop and a report to you.
> Written 2026-12-13. Nothing is built yet. Building starts on your go-ahead.

---

## 0. What we are building (one paragraph)

`/library` is a private, server-rendered section of the existing portfolio (same repo, same Next 16 app, same tokens and atoms). It is backed by a **Postgres** database. A **sync script** reads every Markdown file in `~/Desktop/Tools`, normalises it and loads it into Postgres together with cached images. Only you, and people you invite, can sign in, with **GitHub** or an **email link**. Inside, you see the screens from D12–D28:

- Home with task doors
- ⌘K search
- task pipeline and compare
- Browse
- detail pages for every kind of item
- the collections (prompts, video notes, books, films, job tracker)
- the owner tools (Inbox, pins, ratings, flags, notes, used count)
- mobile, and the motion

The public portfolio gets the gate page and an optional public teaser page. Nothing private ever reaches a visitor's browser.

---

## 1. The designs: what each one fixes, and the deviations I will correct in code

| Design             | Screen                                                                       | Route                                                                                      | Build notes and corrections                                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D12** (LIB1)     | System sheet                                                                 | — (`/kit` extension)                                                                       | Source of truth for the Library atoms. Category chips are outlined in the category colour; pills are mono. Generated covers use one serif initial with a square mark.                                               |
| **D28** (LIB2)     | Gate: logged out / sign in / no access                                       | `/library` (logged out), `/library/sign-in`, `/library/denied`                             | Particle **book** and **padlock** reuse `ParticleField` with new shape targets. Add the missing line "Ask Moses for an invitation." to panel C.                                                                     |
| **D13** (LIB3)     | Library Home                                                                 | `/library`                                                                                 | Doors rail, Pinned, Rediscover + Needs attention, Recently added, Browse strip, footer. The designs show **counts that I invented (REPOS 214 and so on). Every count is computed from the data**, never hard-coded. |
| **D14** (LIB4)     | ⌘K search + empty state                                                      | overlay on every Library route                                                             | Matched words are shown highlighted, not in UPPERCASE as the mock has them. The "Did you mean" suggestion comes from trigram similarity.                                                                            |
| **D15** (LIB5)     | Task: pipeline + compare                                                     | `/library/do/[task]` (`?view=compare`)                                                     | 4 stages, filter chips, the "+N MORE" expander, a sortable compare table, Export CSV. The mock spells it "PIPELNE"; the build uses the correct "PIPELINE".                                                          |
| **D16** (LIB6)     | Browse                                                                       | `/library/browse`                                                                          | Category tree, lens tabs, filter chips, sort, Grid/List/Table, infinite load, skeletons.                                                                                                                            |
| **D17** (LIB7)     | Tool detail                                                                  | `/library/t/[slug]`                                                                        | The sticky action bar sits **under** the top bar. Fix the copy: "02 — **What** it is" (the mock says "When it is") and "**FOUND** VIA…" (the mock says "POUND VIA").                                                |
| **D18** (LIB7-alt) | Detail, second take                                                          | —                                                                                          | Only a reference. D17 is the one to build.                                                                                                                                                                          |
| **D27** (LIB8)     | Detail variants: repo, prompt, guide, book, film, warning                    | `/library/t/[slug]` (variant chosen by `kind`)                                             | The guide gets **no image**. Fix typos ("AdoPodcast", "fiill"), the cut-off recall, and render `[85MM]` as a placeholder. Drop the stray "PICK ONE" strip.                                                          |
| **D19** (LIB9)     | Collections                                                                  | `/library/prompts`, `/library/videos`, `/library/books`, `/library/films`, `/library/jobs` | One page each. The job tracker is owner-only. Fix the "ACIRTS" typo → "ACTION".                                                                                                                                     |
| **D20** (LIB10)    | Inbox, owner controls, needs attention, empty, image missing, loading, guest | `/library/inbox`, `/library/attention` + states inside every view                          | The guest view hides owner sections on the **server**, not only in the UI.                                                                                                                                          |
| **D21** (LIB11)    | Mobile, 5 phones                                                             | all routes at ≤ 767 px                                                                     | Bottom bar, swipe rows, vertical stepper, filter bottom sheet, sticky detail action bar, pull to shuffle.                                                                                                           |
| **D22** (LIB12)    | Motion storyboards                                                           | —                                                                                          | Gate → home (900 ms), door → task (shared title), card → detail (shared image), ⌘K (150 ms). View Transitions + GSAP. Reduced motion means crossfade only.                                                          |
| **D23** (LIB13)    | Door tile study A / B / C                                                    | —                                                                                          | **Decision needed (§13): A image fan is the default, because it matches D13.**                                                                                                                                      |
| **D24** (LIB14)    | Generated covers                                                             | `cover.tsx`                                                                                | A serif initial at 14 % plus a pattern picked from a hash of the name (lines, arcs, dots, diagonals, bands, grid, waves); the book variant is typeset.                                                              |
| **D25** (LIB15)    | Public teaser                                                                | `/library/about` (public)                                                                  | Counts and the category bar come from a **public, aggregated** query. Cards are blurred **placeholder shapes**, never real items. Off by default (env flag).                                                        |
| **D26** (LIB16)    | Dense tables                                                                 | compare table + job tracker                                                                | 52 px rows, hairlines only, tabular numbers, sticky header, closed rows at 50 %.                                                                                                                                    |

---

## 2. Stack additions (the minimum)

| Need            | Choice                                                                                                                                                                                                                                   | Why / push-back                                                                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database        | **Postgres 16**. In dev, a **new container on port 5435** (`docker compose`)                                                                                                                                                             | Port 5432 is already used by another project's container (`hebuza-stack-postgres-1`); I won't touch it. In prod, any managed Postgres (Neon, Supabase, Railway).                                     |
| DB client       | **`postgres`** (porsager): tagged-template SQL, one dependency                                                                                                                                                                           | No ORM. About 12 tables and plain SQL migrations are enough. Drizzle or Prisma would add a schema DSL and a codegen step for little gain.                                                            |
| Migrations      | Numbered `.sql` files plus a 30-line `scripts/db/migrate.ts` (Node 23 runs `.ts` directly)                                                                                                                                               | No migration framework needed.                                                                                                                                                                       |
| Search          | **Postgres full-text (`tsvector`) + `pg_trgm`**                                                                                                                                                                                          | It tolerates typos ("hollya" → Hullyeah) and plain words ("remove background" → BiRefNet). It runs on the server, so the private index is never shipped to the browser. Fuse/MiniSearch are skipped. |
| Markdown → HTML | **`marked`**, with raw HTML escaped                                                                                                                                                                                                      | One small dependency. The card sections are Markdown (bullets, bold, links).                                                                                                                         |
| Auth            | **Hand-rolled, as in the Next 16 auth guide**: database sessions (random token, SHA-256 hash in the DB, httpOnly cookie), GitHub OAuth (two `fetch` calls), and email magic link through **Resend**, which the contact form already uses | No Auth.js: Next 16 Cache Components plus a third-party auth library is the riskiest combination here. About 200 lines that we own.                                                                  |
| Images          | **`sharp`** (already in `node_modules` via Next) to make WebP at 1200×750 and 400×250, plus **Playwright** for screenshots (sync time only, dev dependency)                                                                              | Images are stored in Postgres (`bytea`), about 40 KB each, about 40 MB in total. `shortcut: images in Postgres; move to R2/S3 if the library passes ~5k items.`                                      |
| Validation      | Hand-written checks at the trust boundaries (same style as `contact/actions.ts`)                                                                                                                                                         | No zod; the existing code doesn't use it.                                                                                                                                                            |
| Motion          | Existing GSAP and native View Transitions                                                                                                                                                                                                | Nothing new.                                                                                                                                                                                         |

New environment variables (`.env.local`, and the same in prod):

```
DATABASE_URL=postgres://library:library@localhost:5435/library
SESSION_SECRET=            # 32+ random bytes (cookie signing for the oauth state)
GITHUB_CLIENT_ID= / GITHUB_CLIENT_SECRET=
RESEND_API_KEY= / LIBRARY_MAIL_FROM=      # magic links (dev: link printed to the console)
LIBRARY_OWNER_EMAIL=       # seeded as the owner
TOOLS_DIR=/home/moses/Desktop/Tools
LIBRARY_PUBLIC_TEASER=false
```

---

## 3. Data: every source in `~/Desktop/Tools` and how it becomes rows

Everything is loaded by `scripts/library/sync.ts`. The Markdown stays the source of truth: the sync **reads it and never writes to it**. Owner data (pins, notes and the rest) lives only in Postgres, and re-running the sync never touches it.

### 3.1 Kinds

`tool · repo · prompt · guide · video · book · film · game · learning_list · platform · job`

A **repo** is a Toolkit card with `github_url`, a `github_*` field, or an `owner_repo` filename. Everything else in the Toolkit is a **tool**.

### 3.2 Toolkit_MD (629 cards across `01_…`–`12_…`)

- **Frontmatter → columns:**
  - `name, url, primary_category, excel_category, industries[], pricing, pricing_detail, status, tags[], last_verified`
  - `github_url, github_stars, github_license, github_language`
- **Path → `group` and `subcategory`.** Groups are the 7 shown in the designs:

  | Folder                                                                                              | Group          | Accent |
  | --------------------------------------------------------------------------------------------------- | -------------- | ------ |
  | 01 Graphic Design, 09 Design Productivity Misc, **06 Cross-Industry (incl. Inspiration_Sites_tab)** | Design         | pink   |
  | 02 Web Design                                                                                       | Web            | cyan   |
  | 03 Motion 3D VFX                                                                                    | Motion & 3D    | orange |
  | 04 AI Generative                                                                                    | AI             | lilac  |
  | 05 Development (incl. GitHub_Repos/*)                                                               | Dev            | yellow |
  | 08 Career Productivity, 10 Finance Trading, 11 Marketing Growth, 12 Personal Life Utilities         | Career & Money | green  |
  | 07 Education Reference                                                                              | Learning       | bone   |

  Subcategory names are made human-readable (`React_UI_Libraries` → "React UI libraries"). The full folder path is kept as `source_path`.

- **Body → `sections` (JSONB).** The body is split on `## ` headings into:
  - `what · why · use_cases · cross_industry · when (+ avoid) · strengths · limitations · pricing · related · notes`
  - plus every `## Refresh YYYY-MM-DD…` (as `refreshes[]`) and `## ⚠ …` (as `warnings[]`)

  Extra fields:
  - `recall` = the line `**One-line recall:** …`
  - `when` is parsed into `{situation, action}` pairs from the `**x** → y` bullets; the "Avoid when" bullets go to `avoid[]`
  - `related` links are resolved to slugs (any broken ones are reported by the sync)

- **Freshness:** `last_verified` is a date, or `excel_only_*`, or `excel_plus_knowledge_*`. It is stored as `verified_on` (date or null) plus `verified_kind` (`live | excel_only | excel_knowledge`). The dot is green < 90 days, amber < 180 days, grey otherwise or not live.
- **Source:** taken from `excel_category`: "Instagram transcripts / X" (with the reel id from Notes when present), "Screenshots 2026-12-11 / X", or the Excel seed.
- **Warnings:** taken from `## ⚠` sections, the word "Avoid" in a verdict, and the known cases:
  - Scantrader
  - Cloud_Workers
  - Turnitout
  - JobAssist
  - Surveoo
  - Noise
  - Cluely
  - the 5-site hidden-jobs network (also linked as one **family**)
- **Clean-up done by the sync (all found in the analysis):**
  - Bodies indented by 4 spaces get de-indented: threejs, Playwright, OpenStreetMap, openai_whisper, Adobe_Podcast_Enhance, ManyChat.
  - Duplicate H1s are removed (Whisper and the Free_Learning files).
  - Enum drift is mapped: `filmmaking` → `motion_3d_vfx`; `free_with_paid_tier`, `free_with_unreal` → `freemium`; `unknown` stays `unknown`.
  - Pricing values allowed: `free_open_source | free | freemium | paid | enterprise | pay_per_use | free_trial_paid | unknown`. Status values allowed: `active | beta | waitlist | research | unknown`.
  - **Families** (shown as one group card in lists, linked on detail pages):
    - LUT stores (~9)
    - Rev / Prolific / TranscribeMe / Welocalize
    - Leadfeeder / RB2B / Warmly
    - Higgsfield web and CLI
    - PlayCanvas ×3
    - GeoLibre ×2
    - Eagle / LocateAnything
    - Blender skills ×2
    - Blender MCP ×2
    - the hidden-jobs ×5
    - unslop ×2
    - the 4 identical Dgk67 archive stubs

    The families are listed in `src/content/library/families.ts`.
- **Ignored:** `_TEMPLATE.md`, `_INDEX_*.md` (the app computes its own counts), `_staging/*`. `README.md` is stored once as an `about` note, used by the teaser's "How it's built". `_UNRESOLVED.md` becomes the start of the Needs attention list, if it has entries.

### 3.3 Free_Learning_* (6 compilation files in 07)

- Each file becomes one `learning_list` item.
- Each `### N. Platform` becomes a child **platform** row with: name, url, description, and a `dead` flag (⚠ unverified / archived / defunct / retired / discontinued shows as struck-through, as in LIBRARY_PLAN §6.5).
- Platforms are searchable on their own.

### 3.4 Docs_MD (16 notes) → `guide`

- **Frontmatter:** `title, source_url, source_type, author, published, word_count, category, tags, date_captured, status (distilled/queued/stale)`.
- **Body sections:** recall, takeaways, tools table, breakdown, **Keep / Skip / Verify** (counted), Toolkit backlog, cross-links, open questions, reusable process.
- **The tools table becomes links:** "Tools mentioned" chips go to the matching items.
- **The backlog lines become Inbox drafts**, tagged `source: docs backlog`, so nothing is forgotten.
- `README.md` and `_TEMPLATE.md` are skipped.

### 3.5 Transcripts_MD (14 notes) → `video`

- **Fields:** channel, duration, published, url, status (`distilled` with a breakdown, or `queued`).
- **The README's suggested watch order** becomes `watch_order` on #05–08.
- The YouTube thumbnail comes from the video id (`i.ytimg.com/vi/<id>/hqdefault.jpg`), cached at sync time.
- The owner can mark a note watched.
- The backlog becomes Inbox drafts.

### 3.6 Prompts_MD (26 prompts) → `prompt`

- **Header:** `Category / Best for / Model fit / When in workflow`.
- **Body:** What it does, How to use, **Prompt** (the code block, kept as-is), Tips & variations.
- **Placeholders:** each `[BRACKETED]` token becomes a fillable field.
- **Group:** image / video / writing / career (from the folder).
- **The career chain order** comes from `00-README.md`: Match → Rewrite → ATS → Cover → LinkedIn → Interview → Salary → Follow-up.
- `writing/.Rhistory` is skipped.

### 3.7 Books_MD, Movies_MD

- **Books** (`reading_list.md`, 2 books):
  - title, author, year, type, one-liner, why it matters
  - the owner sets the read status
  - **key ideas** come from the one-liner/why at first (`shortcut: key ideas are hand-written later in the item's notes; no AI generation`)
  - **ISBN and cover** are looked up once from Open Library by title+author at sync time, then cached
- **Films** (`watchlist.md`, 97 + 1 game):
  - each `### N. Title (Year)` becomes a row with type, director, lead, one-liner, "why it lands", the ⚠ verify flag and its alternatives
  - genres come from the aggregate analysis clusters
  - G1 becomes `kind = game`
  - the analysis and hygiene sections are stored as one note shown at the top of Films
  - **posters:** TMDB if `TMDB_API_KEY` is set, otherwise a generated cover (`shortcut: posters optional`)

### 3.8 JobApplications_MD → `job` (owner-only, never shown to guests, never in search for guests)

- **Table rows:** #, company, role, location, ATS, pay, status (✅ 📋 ❌ ❓ → `open | parsed | closed | unknown`), and link.
- The "Patterns" and "How to use" sections are stored as a note.
- Owner fields: `applied_on`, `note`.

### 3.9 Not loaded

- `linear_regression_model/` (a project, so it belongs in `/work`)
- `.claude/`
- `_staging/`
- `.Rhistory`

### 3.10 Tasks: the 17 doors (`src/content/library/tasks.ts`, hand-checked)

Each task has a slug, a title, an accent colour, stages, and rules: `include: { groups?, subcategories?, tags?, slugs? }` and `exclude: { slugs? }`. The sync resolves the rules into `task_items(task, stage, item, rank)` and reports any task with fewer than 8 items. The stages:

1. **Make a launch video**: Plan · Make · Sound · Finish
2. **Design a landing page that doesn't look AI-made**: Direction · Components · Motion · Ship
3. **Build a brand identity**: Research · Mark & type · Assets · Present
4. **Make 3D / Blender work**: Model · Assets · Animate · Render
5. **Generate or edit images**: Generate · Edit · Upscale · Prompts
6. **Voice, music, sound**: Voice · Music · SFX · Clean
7. **Ship a web app / backend**: Frontend · Backend · Payments & mail · Deploy
8. **Build an AI agent**: Models · Framework · Tools & MCP · Skills
9. **Run models locally / cheaply**: Fit · Run · Route · Read
10. **Scrape / automate the browser**: Scrape · Browser · Automate · Data
11. **Security-test something (authorised)**: Learn · Scan · Agents · Harden
12. **Find a remote job**: Boards · Prepare (career prompts) · Track · Beware (hidden-jobs network)
13. **Earn on the side / buy a micro-SaaS**: Gigs · Sell · Buy · Avoid
14. **Grow an audience / SEO / DMs**: SEO · Social · DMs · Outbound
15. **Learn something properly**: Courses · Video notes · Books · Practice
16. **Present / pitch**: Slides · Diagrams · Visuals
17. **Unwind**: Films · Books

---

## 4. Database schema (`db/migrations/0001_init.sql`)

```sql
create extension if not exists pg_trgm;
create extension if not exists unaccent;

create type item_kind as enum ('tool','repo','prompt','guide','video','book','film','game','learning_list','platform','job');

create table items (
  id            bigserial primary key,
  slug          text unique not null,
  kind          item_kind not null,
  title         text not null,
  recall        text,
  "group"       text,              -- design|web|motion|ai|dev|career|learning
  subcategory   text,
  source_path   text unique,       -- relative path in Tools; the sync uses it as the upsert key
  url           text,
  github        jsonb,             -- {url, stars, license, language}
  industries    text[] default '{}',
  tags          text[] default '{}',
  pricing       text, pricing_detail text,
  status        text,
  verified_on   date, verified_kind text,
  source        jsonb,             -- {type: excel|instagram|screenshots|docs|youtube|listicle, ref}
  sections      jsonb not null default '{}',  -- parsed sections, markdown kept per section
  meta          jsonb not null default '{}',  -- per-kind: prompt text/placeholders, film director, job ATS…
  warnings      text[] default '{}',
  family        text,
  parent_id     bigint references items(id) on delete cascade,  -- platform → learning_list
  owner_only    boolean not null default false,                  -- jobs, films (default), notes
  content_hash  text not null,     -- skip unchanged files on re-sync
  search        tsvector generated always as (
                  setweight(to_tsvector('simple', unaccent(coalesce(title,''))),'A') ||
                  setweight(to_tsvector('english', coalesce(recall,'')),'A') ||
                  setweight(to_tsvector('simple', array_to_string(tags,' ')),'B') ||
                  setweight(to_tsvector('english', coalesce(sections->>'what','')),'C')) stored,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  removed_at    timestamptz         -- soft delete when the file disappears; owner data survives
);
create index items_search on items using gin(search);
create index items_title_trgm on items using gin(title gin_trgm_ops);
create index items_group on items("group", subcategory) where removed_at is null;

create table links (from_id bigint references items on delete cascade, to_id bigint references items on delete cascade,
                    relation text, primary key (from_id, to_id));        -- related / mentioned / family
create table tasks (slug text primary key, title text, accent text, position int, stages text[]);
create table task_items (task text references tasks, stage text, item_id bigint references items on delete cascade,
                         rank int, primary key (task, item_id));
create table images (item_id bigint primary key references items on delete cascade,
                     source text, -- og|github|screenshot|cover_api|youtube|none
                     large bytea, small bytea, width int, height int, fetched_at timestamptz, failed text);

create table users (id bigserial primary key, email text unique not null, github_id bigint unique,
                    name text, role text not null check (role in ('owner','guest')),
                    collections text[] not null default '{tools,repos,prompts,guides,videos,books,learning}',
                    invited_at timestamptz default now(), last_seen timestamptz);
create table sessions (token_hash text primary key, user_id bigint references users on delete cascade,
                       expires_at timestamptz not null, created_at timestamptz default now());
create table magic_links (token_hash text primary key, email text not null, expires_at timestamptz not null, used_at timestamptz);

-- owner data (never written by the sync)
create table user_item (user_id bigint references users on delete cascade, item_id bigint references items on delete cascade,
                        pinned boolean default false, rating smallint check (rating between 0 and 3),
                        flag text check (flag in ('try','using','dropped')), note text,
                        used_count int default 0, last_used date, opened_at timestamptz,
                        read_status text, watched boolean, applied_on date,
                        primary key (user_id, item_id));
create table inbox (id bigserial primary key, user_id bigint references users, input text not null,
                    title text, domain text, source text, created_at timestamptz default now(), done_at timestamptz);
create table sync_runs (id bigserial primary key, started_at timestamptz, finished_at timestamptz,
                        added int, updated int, removed int, broken_links int, report jsonb);
```

Rule: **every query goes through `src/lib/library/dal.ts`**, which takes the verified user and applies `owner_only`, the guest's `collections`, and `removed_at is null`. No SQL anywhere else.

---

## 5. Auth and security (follows `docs/01-app/02-guides/authentication*.md`)

**Sign-in flow:**

1. **`/library` with no session** shows the gate (D28-A).
2. **Sign in** opens the glass panel (D28-B) at `/library/sign-in`.
3. **GitHub:**
   - `/library/auth/github` sets a signed `state` cookie and redirects to GitHub.
   - The callback route handler exchanges the code, reads `/user` and `/user/emails`, and **looks up the email in `users`**.
   - Not found → `/library/denied` (D28-C).
   - Found → session created.
4. **Email link:**
   - A Server Action validates the email.
   - **The same message is shown whether the email is invited or not** ("If you're invited, a link is on its way"), so the page can't be used to discover who is invited.
   - Only for invited emails: a 32-byte token is stored hashed with a 15-minute expiry and sent with Resend. In dev, the link is printed to the console.
   - `/library/auth/verify?token=` uses the token once and creates a session.
5. **Session:**
   - a random 32-byte token, stored as a SHA-256 hash in `sessions`, valid 30 days
   - cookie `lib_session`: `httpOnly; secure; sameSite=lax; path=/library`
   - the session is extended when it is used in its last 7 days
6. **Sign out** deletes the row and the cookie.

**Authorization:**

- `src/proxy.ts`, an optimistic check only: no cookie on `/library/*` (except the gate, sign-in, auth and about routes) → redirect to `/library`.
- `dal.ts` `verifySession()`, wrapped in React `cache()`: the **real** check. It runs in every page, Server Action and route handler.
- `requireOwner()` guards the Inbox, attention, jobs, notes and every mutation of owner data.
- With Cache Components on, session reads sit behind `<Suspense>` (the authentication-with-cache-components guide). Item data that doesn't depend on the user is cached with `'use cache'` + `cacheTag('library')`, and `revalidateTag('library')` runs after a sync. Per-user data (pins, notes) is never cached on the server.

**Never-leak rules:**

- Library pages are `noindex`. `robots.ts` disallows `/library`. The sitemap excludes it (except the teaser when it is on).
- Images are served only by `/library/img/[id]` after `verifySession()`, with `Cache-Control: private`.
- No library data goes into `public/` or any static file. The client components get only the data each one needs, never whole rows.
- The teaser uses `publicStats()`, which returns counts only.

**Other protections:**

- CSRF: Server Actions are protected by Next. The OAuth `state` is checked. Mutations reject requests with a foreign Origin.
- Rate limits: magic-link requests limited to 5 per email per hour (counted in the DB). The search endpoint is debounced, and the server caps it at 20 results.
- Seed: `scripts/library/invite.ts <email> [owner|guest] [collections]`. The first run seeds `LIBRARY_OWNER_EMAIL` as the owner. `shortcut: invites via CLI, no invite UI; add an admin page if you invite people often.`

---

## 6. Folder architecture (additions only; existing layers reused)

```
db/migrations/0001_init.sql
docker-compose.library.yml                 postgres:16 on 5435, volume library-pg
scripts/
  db/migrate.ts
  library/sync.ts                          orchestrates the parsers below, reports
  library/parse/{frontmatter,sections,toolkit,learning,docs,transcripts,prompts,books,films,jobs}.ts
  library/images.ts                        og → github → playwright screenshot → cover api → none
  library/invite.ts
  library/parse/*.test.ts                  node:test fixtures from real files (incl. the indented ones)
src/
  proxy.ts
  lib/library/
    db.ts            postgres client (server-only)
    dal.ts           verifySession, requireOwner, every query
    session.ts       create/verify/delete, cookie
    auth-github.ts   auth-email.ts
    search.ts        fts + trigram query builder
    format.ts        freshness(), pricingLabel(), groupAccent(), relative dates
    markdown.ts      marked (escaped HTML)
    cover.ts         hash → pattern for generated covers
  content/library/
    tasks.ts  families.ts  groups.ts (labels, accents, folder → group map)
  app/library/
    layout.tsx                       LibraryChrome (top bar, ⌘K, bottom bar), noindex
    page.tsx                         gate (logged out) or Home
    sign-in/page.tsx  denied/page.tsx  about/page.tsx (public teaser)
    auth/github/route.ts  auth/github/callback/route.ts  auth/verify/route.ts  auth/sign-out/route.ts
    do/[task]/page.tsx
    browse/page.tsx
    t/[slug]/page.tsx
    prompts/page.tsx  videos/page.tsx  books/page.tsx  films/page.tsx  jobs/page.tsx
    inbox/page.tsx  attention/page.tsx
    search/route.ts                  GET ?q= → grouped JSON (session-checked)
    img/[id]/route.ts                private image bytes
    actions.ts                       pin, rate, flag, used, note, read/watched/applied, inbox add/done, shuffle
    export/[task]/route.ts           compare CSV
  components/library/  (same atom/molecule/organism rules; Library-specific pieces only)
```

---

## 7. Component inventory (D12 is the source; the existing atoms are reused first)

**Reused as they are:** `Button`, `IconButton`, `Tag`, `Label`, `Heading` (with its superscript), `Hairline`, `StatusDot`, `Signature`, `Icon`, `Toast`, `Rail`, `ParticleField`, `Reveal`, `Cursor`, `cn`, `gsap`.

### Atoms (new)

| Atom                           | Design | Notes                                                                                                 |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------- |
| `CategoryDot` / `CategoryChip` | D12-01 | group → accent token. The chip is outlined in the accent colour, with mono text in the accent colour. |
| `PricingPill`                  | D12-02 | enum → label: FREE · OPEN SOURCE · FREEMIUM · PAID · PAY-PER-USE · ENTERPRISE · TRIAL                 |
| `StatusPill`                   | D12-02 | ACTIVE (green outline) · BETA · WAITLIST · RESEARCH                                                   |
| `FreshDot`                     | D12-02 | green / amber / grey + `title="Verified 2026-12-11"`                                                  |
| `Stars`                        | D12-02 | ★ 16.1K, formatted with `Intl` compact notation                                                       |
| `WarningStrip`                 | D12-02 | 2 px orange-red left border, ⚠ label + text                                                           |
| `Kbd`                          | D14    | ⌘K, ESC, ↵, ↑↓ key-caps                                                                               |
| `Chip` (filter)                | D12-03 | off / on (filled bone with ×) / clear                                                                 |
| `Segmented`                    | D12-03 | GRID/LIST/TABLE, PIPELINE/COMPARE, SHELF/LIST, WANT/READING/READ                                      |
| `Cover`                        | D24    | generated cover: initial, pattern, corner mark, book variant                                          |
| `Thumb`                        | all    | `next/image` → `/library/img/[id]`, falling back to `Cover`                                           |
| `Skeleton`                     | D20-07 | shimmer block. Reduced motion means a static block.                                                   |
| `Placeholder`                  | D27    | a `[TOKEN]` pill that becomes an inline input on click                                                |

### Molecules

| Molecule                                                       | Design                         |
| -------------------------------------------------------------- | ------------------------------ |
| `ItemCard`: standard / compact / group, plus a warning variant | D12-04, D13, D16               |
| `ListRow`                                                      | D12-04c, D13 recent, D16 inset |
| `DoorTile` (treatment A, B or C)                               | D13, D23                       |
| `SearchBar` (opens the palette)                                | D12-03                         |
| `LensTabs`                                                     | D16                            |
| `SortSelect`                                                   | D16                            |
| `BadgeRow`                                                     | everywhere                     |
| `SituationCard`                                                | D17-01                         |
| `AvoidBox`                                                     | D17-01                         |
| `ProsCons`                                                     | D17-05                         |
| `ChipGroup`                                                    | D17-04                         |
| `RelationCard`                                                 | D17-07                         |
| `VerdictBox`                                                   | D27-guide                      |
| `PromptBlock` (placeholders + copy)                            | D27-prompt                     |
| `GitHubStrip` (+ copy clone)                                   | D27-repo                       |
| `WhereToGet`                                                   | D27-book                       |
| `ReadToggle`                                                   | D27-book                       |
| `PosterCard`                                                   | D19                            |
| `VideoRow`                                                     | D19                            |
| `ChainStep`                                                    | D19                            |
| `JobRow`                                                       | D19, D26                       |
| `AttentionRow`                                                 | D13, D20                       |
| `InboxRow`                                                     | D20                            |
| `EmptyState`                                                   | D20-04/05                      |
| `OwnerControls`: pin, rating, flag menu, used                  | D20-02                         |
| `NoteEditor` (autosave)                                        | D17-08                         |
| `AvatarMenu`                                                   | D12-07                         |

### Organisms

| Organism                                                                  | Design   |
| ------------------------------------------------------------------------- | -------- |
| `LibraryTopBar`                                                           | all      |
| `BottomBar` (mobile)                                                      | D21      |
| `CommandPalette` (grouped results, keyboard, empty state, "did you mean") | D14      |
| `DoorsRail`                                                               | D13      |
| `ItemRail` (pinned, alternatives)                                         | D13, D17 |
| `RediscoverGrid` (+ shuffle)                                              | D13      |
| `AttentionPanel`                                                          | D13, D20 |
| `RecentList`                                                              | D13      |
| `BrowseStrip`                                                             | D13      |
| `CategoryTree` (+ My flags)                                               | D16      |
| `FilterBar`                                                               | D15, D16 |
| `ResultsGrid` / `ResultsList` / `ResultsTable` (infinite load)            | D16      |
| `Pipeline` (desktop columns, mobile stepper)                              | D15, D21 |
| `CompareTable` (sortable, sticky header, CSV)                             | D15, D26 |
| `DetailHero` (per-kind variants)                                          | D17, D27 |
| `ActionBar` (sticky; on mobile docks to the bottom)                       | D17, D21 |
| `DetailSections`                                                          | D17      |
| `NextItem`                                                                | D17      |
| `FilterSheet` (mobile)                                                    | D21      |
| `GateScene` (particle book / padlock)                                     | D28      |
| `SignInPanel`                                                             | D28      |
| `TeaserBar` (stacked category bar)                                        | D25      |
| `FrostedPreview`                                                          | D25      |

---

## 8. Search (`/library/search?q=`)

- **Query:** `websearch_to_tsquery` over `items.search`, combined with `similarity(title, q) > 0.3`. Ranking:
  - title match
  - then `ts_rank`
  - then the owner's pinned and rating
  - then freshness

  Plus a separate check for **tasks** (title trigram).

- **Results are grouped:** Tasks · Tools · Repos · Prompts · Guides · Video notes · Books · Films, with up to 5 per group and counts. Server-Timing gives the "14 MS" in the palette footer.
- **No results:** `select title from items order by similarity(title,q) desc limit 1` → "Did you mean …?" Plus "Search the web ↗" and "Add to Inbox".
- **Prefix filters:**
  - `free:`, `oss:`, `kind:prompt`, `#tag`
  - plain words "repo", "video" and so on act as kind hints
- **Keyboard:**
  - ⌘K or `/` opens the palette
  - ↑↓ moves, ↵ opens, ⌘↵ opens the site, Tab cycles the chips, Esc closes and returns focus
- **Plain-language matches:** recall sentences are "Use when …" and are weighted A, so "remove background" finds BiRefNet. If a known query misses, a small synonyms table in `search.ts` (e.g. `bg → background`) covers it. `shortcut: no embeddings; add pgvector similarity if keyword search misses too often.`

---

## 9. Images (`scripts/library/images.ts`, run by the sync)

Each item tries these sources in order, and the first that works wins:

1. the page's `og:image` (fetched with a 5 s timeout)
2. the GitHub social preview, for repos
3. a **Playwright** homepage screenshot (1440×900, dark mode, cookie banners ignored)
4. Open Library cover (books), TMDB (films, if a key is set), YouTube thumbnail (videos)
5. none

Then **sharp** makes WebP versions at 1200×750 and 400×250, and stores them in `images`.

Rules:

- When every source fails, `images.failed` is set, the item shows in **Needs attention → Image missing**, and the UI renders `Cover`.
- Runs 4 at a time. Refreshes only images that are missing or older than 180 days.
- The owner can **Replace image** (upload, up to 2 MB, png/jpg/webp checked by its magic bytes) and **Retry fetch**.
- No hotlinking to external images at runtime.

---

## 10. Build phases (one at a time; each ends with the loop from BUILD_PLAN §5)

The loop for every phase:

1. Build it.
2. Take Playwright screenshots at 1440, 834 and 390 px.
3. Compare them side by side with the D-image, and fix until it matches.
4. Check keyboard use, reduced motion and the console.
5. Run `next build` and the `node --test` suites.
6. **Report to you and stop.**

| Phase                              | Builds                                                                                                                                                                                                                                                                                           | Design                    | Done when                                                                                                                                                                                                                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 · Database**                  | docker compose (5435), migration runner, schema, `db.ts`, `dal.ts` skeleton, `.env.example`                                                                                                                                                                                                      | —                         | `npm run db:migrate` creates every table. `dal.ts` is the only importer of `db.ts` (lint rule).                                                                                                                                                                                                           |
| **L1 · Sync**                      | All parsers (§3) with fixture tests built from real files; `sync.ts` with an upsert by `source_path`, a content hash, soft deletes, families, task resolution, link resolution, and a report (`added/updated/removed`, broken links, unknown enums, tasks under 8 items); `npm run library:sync` | —                         | **Every file under Tools/ becomes an item, or is listed in the report as intentionally skipped.** The counts match the folders: 629 Toolkit cards (incl. the 6 learning lists; the designs' "637" becomes the real count), 16 docs, 14 videos, 26 prompts, 2 books, 97 films + 1 game, 46 jobs. Re-running changes nothing. Owner data survives a re-sync. |
| **L2 · Images**                    | `images.ts`, the `/library/img/[id]` route, `Cover`                                                                                                                                                                                                                                              | D24                       | Each item has an image or a cover. The failures appear in the report.                                                                                                                                                                                                                                     |
| **L3 · Auth + gate**               | `session.ts`, GitHub + email routes, `invite.ts`, `proxy.ts`, gate / sign-in / denied pages, the particle book and padlock targets                                                                                                                                                               | D28, D22-A                | Logged-out `curl` of every `/library/*` URL gets a redirect or the gate. A non-invited GitHub account gets the denied page. No library string appears in the public bundle (grep of `.next/static`). A guest can't reach owner routes or actions.                                                         |
| **L4 · Library atoms + chrome**    | Every new atom, plus the `LibraryTopBar`, `AvatarMenu`, `BottomBar` and `/kit` Library panel                                                                                                                                                                                                     | D12                       | `/kit` matches D12.                                                                                                                                                                                                                                                                                       |
| **L5 · Detail page**               | `t/[slug]` with all kind variants (tool, repo, prompt, guide, book, film, warning, learning list, platform, video, job), the action bar, owner controls, notes, alternatives, next item                                                                                                          | D17, D27, D20-02          | Each kind renders from real data. Owner actions persist. Guests see no owner controls.                                                                                                                                                                                                                    |
| **L6 · Search**                    | `search.ts`, the route, `CommandPalette`                                                                                                                                                                                                                                                         | D14, D22-D                | "remove backgr" → BiRefNet first. "hollya renderr" → a did-you-mean. Fully usable by keyboard. Under 50 ms on 800 items.                                                                                                                                                                                  |
| **L7 · Browse**                    | `browse` with the tree, lenses, filters (URL state), sort, grid/list/table, infinite load, skeletons, empty state                                                                                                                                                                                | D16, D20-04/07            | Filters can be shared by URL. Back restores the scroll position.                                                                                                                                                                                                                                          |
| **L8 · Home + tasks**              | Home (doors, pinned, rediscover + shuffle, attention, recent, browse strip), `do/[task]` pipeline + compare + CSV                                                                                                                                                                                | D13, D15, D23, D26, D22-B | All 17 tasks show items in each stage. The compare table sorts. The CSV downloads.                                                                                                                                                                                                                        |
| **L9 · Collections + owner pages** | prompts (+ chain), videos, books (shelf), films (poster wall, genres, watched), jobs (owner), inbox, attention                                                                                                                                                                                   | D19, D20                  | Each collection uses its real data. The jobs page returns 404 for guests.                                                                                                                                                                                                                                 |
| **L10 · Motion + mobile**          | View Transitions (door → task, card → detail), GSAP gate sequence, palette in/out, doors stagger; mobile bottom bar, swipe rows, stepper, filter sheet, docked action bar, pull to shuffle                                                                                                       | D21, D22                  | Matches the storyboards. Reduced motion means crossfades only. Touch targets of at least 44 px.                                                                                                                                                                                                           |
| **L11 · Teaser + hardening**       | `/library/about` (flagged), footer "Library 🔒" link, robots/sitemap/noindex, axe, Lighthouse, a security pass (`/ponytail-review`), and a README section "How to sync / invite / deploy"                                                                                                        | D25                       | axe shows 0 violations. Accessibility, best practices and SEO all reach 100. The Library routes reach ≥ 90 performance. The security checklist passes.                                                                                                                                                    |

Rough size: L1 and L5 are the biggest. Every other phase is about a day of work for me, with your review in between.

---

## 11. Tests (lazy but sufficient)

- **Parsers:** `node --test` with fixtures copied from real files: a normal card, an indented card, a Free_Learning file, a doc, a queued transcript, a prompt with placeholders, a film entry with ⚠, and the jobs table.
- **Sync:** idempotency (running it twice leaves zero changes), and a soft delete keeps `user_item` rows.
- **Auth:** an expired session, a reused magic link, a forged state, a non-invited email, and a guest hitting an owner action → all rejected.
- **Search:** the 5 example queries from the designs, with the expected top result for each.
- **E2E smoke (Playwright, already used for screenshots):** sign in with a dev-only test session → Home → door → card → pin → search → sign out.

---

## 12. Daily use, once it's built

```
npm run library:db      # start Postgres (docker compose, port 5435)
npm run library:sync    # after Claude adds/edits cards in ~/Desktop/Tools  (≈ 1 min; images cached)
npm run library:invite friend@mail.com guest tools,prompts,books
```

**Deploy:**

1. Set the env vars on the host.
2. Point `DATABASE_URL` at managed Postgres.
3. Run the sync **from your machine** against the prod DB. Your Tools folder lives on your laptop, so the server never needs it.

`shortcut: sync is manual from your laptop; add a scheduled job only if you want it automatic.`

---

## 13. Decisions I need from you before L8 (the defaults let me start without them)

| Decision                         | Default                                                     |
| -------------------------------- | ----------------------------------------------------------- |
| Door tile style (D23)            | **A, image fan** (matches D13)                              |
| Public teaser `/library/about`   | **Off** (`LIBRARY_PUBLIC_TEASER=false`)                     |
| Films visible to guests          | **No** (owner-only like jobs)                               |
| Hosting for prod Postgres        | Decided at L11. Dev runs locally on 5435.                   |
| GitHub OAuth app + Resend sender | Needed at L3. Until then, dev runs on a console magic link. |

---

## 14. Quality bar (every phase)

- Matches its D-image at 1440 px, and works cleanly at 834 and 390 px.
- No private data in static output, logs or the client.
- Every query goes through the DAL.
- Keyboard usable, with a visible focus ring. AA contrast. Reduced motion respected.
- No console errors. `next build`, `eslint`, `tsc` and `node --test` all pass.
- Every count on screen comes from the database.
