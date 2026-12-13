# The Library: a private toolkit inside the portfolio

> Spec, written before any design work. It covers the idea, what each screen does, what happens on each click, and how it works underneath.
> Source material: `/home/moses/Desktop/Tools` (Toolkit_MD with about 637 tool cards, Docs_MD, Transcripts_MD, Prompts_MD, Books_MD, Movies_MD, JobApplications_MD).
> Written 2026-12-13.

---

## 1. The idea in one paragraph

The portfolio has two layers. The **outside** is the portfolio people see today: Home, Work, About, Contact. The **inside** is _The Library_, a private room only you (and people you invite) can enter. It holds everything you have collected: tools, repos, prompts, guides, video notes, books and films. They are organised so you can **find** something when you have a job to do, **remember** things you have forgotten, and **understand** each item before you use it. The outside shows your work. The inside is your workshop wall.

Three questions drive the whole design, in this order:

1. **"I need to do X. What do I have?"** Start from the task. This is the main way in.
2. **"What was that thing called?"** Search, for when you remember half of something.
3. **"What is this and why did I save it?"** The detail page, so you understand an item.

Plain browsing by category supports all three, but it is not the main way in. Your folders are organised by _what a tool is_ (04_AI_Generative/Video_Generation). Your memory works by _what you were trying to do_ ("make a launch video"). The Library has to connect the two.

---

## 2. Who uses it

| Person                                               | Access                    | What they see                                                                                                          |
| ---------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Visitor (recruiter, client)                          | No login                  | The normal portfolio. A quiet **"Library 🔒"** link in the footer, plus an optional public teaser page (§9).           |
| You (owner)                                          | Full                      | Everything, including personal collections (job tracker, watchlist) and owner actions (pin, mark used, notes, flags).  |
| Guest (a friend, student or collaborator you invite) | Read-only, invited by you | The collections you choose, usually tools, prompts and books. Never personal ones such as the job tracker. No editing. |

Personas the Library must serve, because your collection spans all of them:

- **Designer:** fonts, mockups, colour, inspiration, UI libraries.
- **Software engineer:** SDKs, backend, agent skills, MCP servers, self-hosting.
- **Motion/3D/video creative:** Blender add-ons, LUTs, SFX, AI video, Remotion.
- **Learner:** courses, ML maths, books, video notes.
- **Earner:** job boards, side income, marketing, buying micro-SaaS.

---

## 3. Getting in (login flow)

1. The visitor is anywhere on the portfolio. The footer has a small mono label **`LIBRARY ↗`** with a lock glyph. It is deliberately understated; it is not in the main nav.
2. Clicking it opens **`/library`**. Without a session you see the **gate**:
   - The same black void and particle field as Home, with the particles slowly forming a closed book shape.
   - Headline in Instrument Serif: _"The Library."_ Below it in mono: _"Private collection. 637 tools, 26 prompts, 16 guides, 97 films."_ (the counts are real and come from the data).
   - One button: **Sign in**. There is no sign-up form. Access is by invitation only.
3. **Sign in** → choose GitHub or a one-time email link. The server checks an **allowlist** (your email plus invited emails). If you are not on it you see a polite page: _"This room is private. Ask Moses for access."_ plus a link back to the portfolio.
4. On success the particles "open the book" (about 600 ms, skipped under reduced motion) and you land on **Library Home**.
5. The session lasts 30 days. **Sign out** is in the avatar menu at the top right.

Rules:

- Private content is **never** shipped to the browser for logged-out users. It is not in `public/`, not in the JS bundle and not in the sitemap. Every library route is rendered on the server after the session check.
- `/library/*` is `noindex` and excluded from `robots`/`sitemap`.
- Guests get a role, and the server filters collections by role. Hiding data in the UI alone is not enough.

---

## 4. What lives in the Library (the data model)

Every item, whatever its kind, becomes one **Entry**:

| Field                      | From                                                     | Used for                                                                                           |
| -------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `kind`                     | which folder it came from                                | tool · repo · prompt · guide (Docs) · video note (Transcripts) · book · film · learning list · job |
| `title`, `slug`            | `name` / filename                                        | display, URL                                                                                       |
| `recall`                   | the **One-line recall** line                             | the single most important sentence; shown on every card                                            |
| `category` / `subcategory` | folder path (e.g. `04_AI_Generative / Video_Generation`) | browse tree                                                                                        |
| `industries[]`             | frontmatter                                              | "For designers / engineers / creatives…" lenses                                                    |
| `tags[]`                   | frontmatter                                              | filters, related items                                                                             |
| `pricing`                  | frontmatter enum                                         | filter + badge (Free · OSS · Freemium · Paid · Pay-per-use)                                        |
| `status`                   | frontmatter                                              | badge (Active · Beta · Waitlist · Research) and warnings                                           |
| `url`                      | frontmatter                                              | **Open** button                                                                                    |
| `github`                   | `github_url`, stars, licence, language                   | repo strip on cards                                                                                |
| `last_verified`            | frontmatter                                              | freshness dot: green under 90 days, amber under 180, grey older or `excel_only`                    |
| `source`                   | `excel_category` (e.g. "Instagram transcripts")          | "Where I found it"                                                                                 |
| `sections`                 | the 10 template sections                                 | the detail page                                                                                    |
| `related[]`                | the "Related tools" links                                | "Alternatives" rail                                                                                |
| `warnings[]`               | `⚠` sections, "Avoid" verdicts                           | red banner on card and detail                                                                      |
| `image`                    | see §8                                                   | visual memory                                                                                      |
| `tasks[]`                  | **new**, generated (see §5)                              | the "I need to…" doors                                                                             |

Owner-only fields kept by the app (these are _not_ written back into your Markdown):

- `pinned`
- `used_count` / `last_used`
- `my_notes`
- `rating` (★ 1–3)
- `flag`: "try this", "using", "dropped"

---

## 5. Task doors: the main way in

These are new, and the part that makes your collection usable. A **Task** is a job you actually do, phrased as a verb. Each Task maps to a set of entries, drawn from many folders at once.

Starter task list, taken from what is actually in your folders:

| Door                                                | Pulls from                                                                                                                                                 |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Make a launch / promo video**                     | Remotion, HyperFrames, Runway, Google Flow, Higgsfield, ElevenLabs, Epidemic, LUT stores, OpenMontage, Captions-Reel guide, video prompts                  |
| **Design a landing page that doesn't look AI-made** | taste-skill, Impeccable, Hallmark, unslop, Emil Kowalski, shadcn/Aceternity/Magic UI, GSAP/Motion/Lenis, Refero, inspiration sites, PostHog 5-levels guide |
| **Build a brand identity**                          | branding, fonts, mockups, Pomelli, Lovart, Bloom, Canva, This Is Marketing (book)                                                                          |
| **Make 3D / Blender work**                          | Blender add-ons, Blender skills and MCPs, Rodin, Poly Haven, Kimodo, 54 Modifiers note                                                                     |
| **Generate or edit images**                         | Image_Generation, BiRefNet, Magnific, image prompts (headshot, product ad, anime…)                                                                         |
| **Voice, music, sound**                             | ElevenLabs, Suno, Whisper, voicebox, Dia, SFX libraries, Adobe Podcast                                                                                     |
| **Ship a web app / backend**                        | Supabase, Convex, Stripe, Resend, Upstash, Coolify, Vercel AI SDK, Playwright                                                                              |
| **Build an AI agent**                               | Agent SDKs, MCP servers, agent skills, OpenRouter/FreeLLMAPI, Jev/laya, Docs AI_Infrastructure guides                                                      |
| **Run models locally / cheaply**                    | Local_Inference, FreeLLMAPI guides, Big-Models-Tiny-RAM note                                                                                               |
| **Scrape / automate the browser**                   | Crawl4AI, Scrapling, Apify, pinchtab, browser-use, n8n                                                                                                     |
| **Security-test something (authorised)**            | Security_Testing, TryHackMe, Claude-Red guide                                                                                                              |
| **Find a remote job**                               | Career_Jobs (HiringCafe first), career prompt chain, job tracker, the ⚠ hidden-jobs warning                                                                |
| **Earn on the side / buy a micro-SaaS**             | Side_Income, SideProjectors, TrustMRR, monetisation docs                                                                                                   |
| **Grow an audience / SEO / DMs**                    | Marketing_Growth, faceless-niches note, Postiz                                                                                                             |
| **Learn something properly**                        | Education, Free_Learning lists, ML maths order, queued video notes, books                                                                                  |
| **Present / pitch**                                 | Pitch, Canva, oil-slide, Napkin, diagram skills                                                                                                            |
| **Unwind**                                          | Movies watchlist, books                                                                                                                                    |

How tasks are assigned:

- A build script proposes tasks from tags, industries and categories.
- You confirm or edit them in a small `tasks.yaml` (around 17 doors, ~5 lines each). That is the only hand-written file.

shortcut: tasks are keyword rules plus one hand-checked YAML, not embeddings. Upgrade to embedding similarity if the rules start missing obvious items.

---

## 6. Screen by screen: what you see and what each click does

### 6.1 Library Home (`/library`)

The layout from top to bottom:

```
┌────────────────────────────────────────────────────────────────┐
│ THE LIBRARY            [⌘K  Search everything…]      (avatar)  │
├────────────────────────────────────────────────────────────────┤
│  "What are you making today?"   (Instrument Serif, h1)          │
│  ┌──────────┐┌──────────┐┌──────────┐┌──────────┐  →  scroll   │
│  │Launch    ││Landing   ││Brand     ││3D/Blender│   (task      │
│  │video  38 ││page   52 ││ident. 24 ││      31  │    doors)    │
│  └──────────┘└──────────┘└──────────┘└──────────┘              │
├────────────────────────────────────────────────────────────────┤
│  PINNED · your go-to tools (horizontal rail of cards)          │
│  REDISCOVER · 6 things you saved and never opened              │
│  RECENTLY ADDED · last batch (2026-12-11, 144 items)           │
│  NEEDS ATTENTION · stale / fetch-failed / ⚠ warnings (owner)   │
├────────────────────────────────────────────────────────────────┤
│  BROWSE  Tools · Repos · Prompts · Guides · Videos · Books ·    │
│          Films · Learning  (counts under each)                  │
└────────────────────────────────────────────────────────────────┘
```

- **Click a task door** → opens the **Task view** (§6.3).
- **Hover a door (desktop)** → the door's accent colour fills in and 3 tool images fan out behind it as a preview.
- **On mobile, swipe the doors row** → it scrolls horizontally with snap. Swiping past the last door shows "All tasks →".
- **Rediscover** works against forgetting. It shows a random set of items you have never opened or not opened in 90+ days, weighted toward ones rated ★3 or pinned. A **shuffle ↻** button re-rolls it.
- **Click any card** → opens the **Detail** page (§6.5).
- **Click a Browse kind** → opens the **Browse view** filtered to that kind (§6.4).

### 6.2 Search (⌘K / `/` / tap the search bar)

This is a full-screen overlay, like a command palette.

- Results appear **as you type**, grouped: Tasks → Tools → Repos → Prompts → Guides → Books/Films.
- Search covers title, recall, tags, "what it is" and **my_notes**, so your own words find things too.
- Typos are tolerated: "aceternty", "hollya" and "sculptr" still match, which matters because some reel names were misheard.
- **Plain-language questions work**, because recall lines are written as "Use when…". Typing _"remove background"_ ranks BiRefNet first even though "remove" is not in its title.
- Quick filters in the query: `free:` `oss:` `repo:` `video` `#blender` `kind:prompt`.
- **↑↓ to move, ↵ to open, ⌘↵ to open the tool's real website** in a new tab.
- When nothing matches: _"Nothing in the Library. Search the web for 'X' ↗"_, plus _"Add it to Inbox"_ (owner).

shortcut: client-side fuzzy index (MiniSearch or Fuse) over about 800 entries, sent only to signed-in sessions. Upgrade to server search if it grows past about 5k entries.

### 6.3 Task view (`/library/do/make-a-launch-video`)

This page answers "I want to do X" as a **pipeline**, not a pile:

```
MAKE A LAUNCH VIDEO                                   38 items
Step 1 · Plan        Step 2 · Make        Step 3 · Sound      Step 4 · Finish
 Captions-Reel guide   Remotion ★          ElevenLabs          LUT stores
 video prompts         HyperFrames         Epidemic            FFmpeg
                       Runway / Flow       Suno                Adobe Podcast
```

- Each task is broken into **3–5 stages** (set in `tasks.yaml`). Within a stage, the cards are ordered: pinned first, then ★ rating, then free before paid.
- **Toggle "Compare" (top right)** → the same items become a table with these columns: pricing · status · licence · stars · last verified · one-line recall. Click a column header to sort.
- **Filter chips:** Free only · Open source · Local / self-hosted · No signup · Hide stale.
- **Click a card** → Detail page. A breadcrumb back to this task is kept.
- On mobile, the stages become a **vertical stepper**, and each stage is a horizontally swipeable card row.

### 6.4 Browse view (`/library/browse?kind=tool&cat=…`)

Browse is for exploring when you have no specific task.

- **Left rail (desktop) / bottom sheet (mobile):** a tree that mirrors your folders, in plain words. "AI Generative → Video Generation (18)" instead of `04_AI_Generative`.
- **Top bar:**
  - **lenses**: All · Designer · Engineer · Creative · Learner · Earner (each one maps to `industries[]`)
  - **sort**: Recently verified · A–Z · Most used · Most stars
  - **view toggle**: Grid (image cards) · List (dense rows) · Table
- **Filter chips** stack up: pricing, status, licence, source (Excel / Instagram / Screenshots), has-warning, my flag ("try this").
- The URL holds the full filter state, so any view can be bookmarked or shared with a guest.
- **Infinite scroll** in batches of 48, with a counter in the corner: "142 of 637".

### 6.5 Detail page (`/library/t/remotion`): understanding one item

This is where you understand a thing. The layout from top to bottom:

1. **Hero**
   - **Left:** large image (§8) at 16:10 with rounded corners. Hover zooms slightly.
   - **Right:**
     - kind label and category breadcrumb ("Motion & 3D › Motion tools")
     - title in Serif
     - the recall sentence, set large
     - badges: Pricing · Status · Licence · ★ stars · language
     - freshness dot with "verified 2026-12-11"
2. **Primary actions** (sticky on scroll):
   - **Open site ↗**
   - **GitHub ↗** (if a repo)
   - **Copy link**
   - Owner only: **Pin**, **Mark used today**, **★ rate**, **Flag** (Try / Using / Dropped).
3. **⚠ Warning banner**, if the card has one (e.g. Scantrader "Avoid", the hidden-jobs network, a licence trap such as RedInk being non-commercial). It is red-orange and cannot be missed.
4. **"When to reach for it"**, placed _first_ and not buried. It shows the `situation → action` bullets as cards, plus a muted **Avoid when** box.
5. **What it is · Why it matters to you**, as short paragraphs.
6. **Use cases · Cross-industry uses**, as two columns of chips.
7. **Strengths vs Limitations**, as a two-column comparison with ✓ and ✕.
8. **Pricing**, the full detail.
9. **Alternatives & companions**, a horizontal rail built from "Related tools". Each card shows _why_ it is related: "cheaper", "open-source", "same vendor".
10. **Appears in tasks:** chips linking back to Task views.
11. **Where I found it:** the source ("Instagram reel, 2026-12-11", "Excel seed", "Docs: 7 GitHub Repos guide"), with a link to the Docs/Transcripts note if there is one.
12. **My notes** (owner): a plain textarea that autosaves.
13. **Prev / Next** within the current list, using ← → keys or a swipe on mobile.

Variants by kind:

- **Repo:** a GitHub strip at the top with stars, licence, language and "Clone" (copies `git clone …`).
- **Prompt:** the prompt text in a mono block with a **Copy prompt** button. `[PLACEHOLDERS]` are highlighted; clicking one turns it into an input, so you can fill it in and copy the finished prompt. Shows "Best for" and model badges (Veo, Kling, Nano Banana…).
- **Guide (Docs):** the Keep ✅ / Skip ❌ / Verify ⚠ verdict boxes come first, then the takeaways, then a list of the tools it mentions, linked to their cards.
- **Video note:** a YouTube thumbnail, duration and channel. If the note is queued: _"Not distilled yet. Watch ↗ / Mark as watched."_
- **Book:** see §7.
- **Film:** poster, year, director, "why it lands" and a **Watched ✓** toggle.
- **Learning list:** the platforms as a numbered list. Each row has Open ↗; dead or retired platforms are struck through.

### 6.6 Collections other than tools

| Collection         | Main view                                                                                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prompts (26)       | Grid grouped by Image / Video / Writing / Career. The career prompts show as a **numbered chain** (Match → Rewrite → ATS → Cover → LinkedIn → Interview → Salary → Follow-up), so you follow it in order. |
| Guides (16)        | List with the verdict shown as a coloured dot.                                                                                                                                                            |
| Video notes (14)   | Two tabs: Distilled · Queued (watch list). Shows the suggested watch order.                                                                                                                               |
| Books              | Shelf view (covers) ↔ list.                                                                                                                                                                               |
| Films (97) + Games | Poster wall, genre chips, Watched / Not yet. Owner only by default.                                                                                                                                       |
| Job tracker (46)   | **Owner only, never shared.** Table with status colours and an "Applied on" date field.                                                                                                                   |

### 6.7 Inbox (owner)

This replaces "paste links into Claude and hope". Paste a URL, a GitHub link or a book title → it goes into **Inbox** as a draft with just the title and link. It sits there until it is turned into a full card, the way your current Claude workflow does it. The badge count shows in the top bar.

shortcut: the Inbox only stores links. Turning one into a card still happens in Claude Code against the Tools folder. Upgrade to in-app processing only if you find yourself living in the Inbox.

---

## 7. Books and things you don't have a link for

Some items, books especially, have no "Open site". For those, the card still has to stand on its own:

- **Title, author, year, type** ("Marketing & business", "Memoir / psychology").
- **One-liner:** what it is about in one sentence.
- **Why it matters to you:** taken from your reading_list.
- **Key ideas:** 3–5 bullets (for example: "smallest viable audience", "people like us do things like this").
- **Where to get it** (generated): ISBN, Open Library link, Google Books, a library search, and the publisher. No pirate links.
- **Read status:** Want · Reading · Read, plus your notes.
- **Cover image:** from Open Library covers by ISBN. If there is none, a typographic cover in your theme (title in Serif on a category-colour field).

The same pattern applies to anything without a URL (a course mentioned in a transcript, the "Niche Bending framework"): _"No link saved. Search for it: Google ↗ · YouTube ↗ · GitHub ↗"_, pre-filled with the title.

---

## 8. Images: visual memory

The aim is that every card has a picture you would recognise. The image is chosen in this order; the first that works wins:

1. **The site's own Open Graph image**, fetched once at build time.
2. **The GitHub social preview** for repos (`opengraph.githubassets.com/...`).
3. **A screenshot** of the homepage taken once with Playwright (already in your Toolkit), 1200×750 WebP.
4. **For books:** the Open Library cover. **For films:** the poster from TMDB. **For video notes:** the YouTube thumbnail.
5. **A generated cover:** the tool's initial letter in Instrument Serif on its category colour, with the favicon in the corner. It always works and never looks broken.

- Images are stored in **private storage** (not `public/`) and served through an authenticated route, resized by `next/image`.
- A refresh script re-runs only for items that are missing an image or are older than 180 days.
- Owner can **"Replace image"** on the Detail page, to upload a better screenshot.

Pushback, in one line: grabbing about 700 screenshots live in the browser would be slow and fragile. Do it once at build time, cache the results, and fall back to the generated cover.

---

## 9. What the outside world sees

- A footer link, **Library 🔒**.
- An optional public **`/library/about`** teaser. It describes the practice ("I keep a verified, task-indexed library of 600+ tools across design, motion, AI and engineering"), shows live counts and a category donut, and blurs out 6 sample cards. It says something about how you work without exposing the collection. **Off by default**; switch it on if you want it as a portfolio piece.
- **Nothing else.** No titles, no lists, no search.

---

## 10. Look and feel (same world as the portfolio)

The Library uses the portfolio's existing visual language, made calmer and denser because this is a working space:

- **Palette:**
  - background `void #0B0B0C`
  - cards `surface #141416` / `surface-2`
  - hairlines `line #2A2A2E`
  - text `bone`, secondary `mute`
- **Accent colour per top-level category,** used on chips, door tiles and generated covers:
  - Design → **pink**
  - Web → **cyan**
  - Motion/3D → **orange**
  - AI → **lilac**
  - Dev → **yellow**
  - Career/Money → **ok green**
  - Learning → bone
- **Fonts:** Instrument Serif for titles and the big "What are you making today?"; Inter for body text; DM Mono for labels, counts, badges and keyboard hints.
- **Card:** image on top, mono category label, title, two-line recall, and a badge row of pricing, freshness dot and ★.
- **Motion:**
  - cards rise 8 px and fade in on scroll
  - door hover fans out images
  - the detail hero image cross-fades from the card it came from (shared-element transition)
  - all of it is skipped under `prefers-reduced-motion`
  - particles appear only on the gate, never inside the working screens (speed matters there)
- **Density:** Grid is the default for Tools, List the default for Guides and Prompts. The choice is remembered.

---

## 11. Navigation summary

| Input                             | Action                              |
| --------------------------------- | ----------------------------------- |
| `⌘K` / `/`                        | Search                              |
| `g h` / `g t` / `g b`             | Library home / Tasks / Browse       |
| `← →` on a Detail page            | Previous / next item                |
| `o`                               | Open the tool's site                |
| `p` / `u`                         | Pin / mark used (owner)             |
| `Esc`                             | Close overlay, go back              |
| Mobile swipe ← → on a Detail page | Previous / next                     |
| Mobile swipe on a doors/rail row  | Scroll the row                      |
| Mobile bottom bar                 | Home · Search · Tasks · Browse · Me |
| Pull down on Home (mobile)        | Re-roll Rediscover                  |

Breadcrumbs are always shown: `Library › Make a launch video › Remotion`. Back always returns you to the same scroll position and filters.

---

## 12. How it works underneath (engineering)

**Where the data lives:** the Markdown in `~/Desktop/Tools` stays the **source of truth**, and you keep curating it with Claude the way you do now. The site never edits it.

**Pipeline:**

```
~/Desktop/Tools/**/*.md
   └─ scripts/library-build.ts  (gray-matter + remark)
        ├─ parse frontmatter + split the 10 sections
        ├─ normalise enums (fixes "free_with_unreal", "filmmaking"…)
        ├─ fix the 4-space-indented cards (threejs, ManyChat, Whisper…)
        ├─ resolve "Related tools" links → slugs (report broken ones)
        ├─ apply tasks.yaml
        ├─ fetch/cache images (§8)
        └─ write library.json  (~5–8 MB) + images
   └─ upload to private storage (or a private DB)
```

- **Storage:** the generated `library.json` and images go to **private object storage** (e.g. Vercel Blob or Cloudflare R2 with private access). They do _not_ go into the git repo, because the repo and the deployed bundle may be public.
- **Owner data** (pins, usage, notes, ratings, flags, Inbox): a small database, one table each: Postgres via Supabase/Neon, or Upstash Redis.
- **Auth:** Auth.js (or Supabase Auth) with GitHub plus email magic link. An **allowlist** in an env var or DB table gives each user a role (`owner` / `guest`) and the collections they may see. Session check in `proxy`/middleware **and again** in each server component, because middleware alone is not enough.
- **Routes:**

  | Route                   | Purpose                   |
  | ----------------------- | ------------------------- |
  | `/library`              | home or gate              |
  | `/library/do/[task]`    | task view                 |
  | `/library/browse`       | browse view               |
  | `/library/t/[slug]`     | detail                    |
  | `/library/inbox`        | owner only                |
  | `/library/api/img/[id]` | authenticated image proxy |

  All are dynamic and server-rendered after the session check. `noindex`. Excluded from the sitemap.

- **Search:** after sign-in the server sends a compact search index (title, recall, tags, notes) to the client, and MiniSearch handles typo-tolerant search.
- **Updating:** run `npm run library:sync` after Claude adds cards. It rebuilds and uploads in under a minute, with no redeploy. A "Last synced" date shows in the footer.
- **Read the Next 16 docs** in `node_modules/next/dist/docs/` before building, because auth/proxy and caching APIs differ from older versions (AGENTS.md).

---

## 13. Data clean-up the build should handle (found in the analysis)

- Body indented 4 spaces, which breaks rendering: threejs, Playwright, OpenStreetMap, openai_whisper, Adobe_Podcast_Enhance, ManyChat → de-indent.
- Enum values outside the allowed lists → map them (e.g. `filmmaking` → `motion_3d_vfx`; `free_with_*` → `freemium`).
- Duplicate H1 in Free_Learning files and Whisper → drop the second one.
- Near-duplicate stubs (Rev/Prolific/TranscribeMe/Welocalize; Leadfeeder/RB2B/Warmly) → show as a **group card** with variants, not 4 identical cards.
- Same-vendor splits (Higgsfield web and CLI, PlayCanvas ×3, GeoLibre ×2, Eagle/LocateAnything) → linked as "Same family".
- `excel_only_*` / `⚠ Live fetch failed` → grey freshness dot plus the "Needs attention" list.
- The stale `_INDEX_*` files are ignored; the app computes its own counts.
- **Out of scope:** `linear_regression_model` (it is a project, so it belongs in `/work`), `.claude/`, `_staging/`.

---

## 14. Phases (when you're ready to build)

1. **Data:** the build script, `library.json`, image cache, `tasks.yaml`. _Done when:_ every card parses and broken links are listed.
2. **Gate + auth:** allowlist, roles, the private storage route. _Done when:_ a logged-out curl of any library URL gets a redirect, and no private string appears in the public bundle.
3. **Detail page:** all kind variants, warnings, alternatives.
4. **Browse + Search.**
5. **Home + Task views:** the doors, Rediscover, compare table.
6. **Owner layer:** pin, used, notes, ratings, flags, Inbox.
7. **Mobile pass + motion + a11y**, plus the optional public teaser.

---

## 15. Decided defaults (change any of them)

- Route name **`/library`**. `/kit` is already the design-system page.
- Invite-only; there is no sign-up.
- The job tracker and watchlist are owner-only.
- The public teaser is off.
- The Markdown in `~/Desktop/Tools` stays the source of truth. The site reads it and never writes it.

Not decided here, saved for the design phase: the exact card dimensions, door tile art, and whether Home leads with doors or with search.
