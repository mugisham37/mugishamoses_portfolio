# Library Design-by-Prompt Plan

The method for turning `LIBRARY_PLAN.md` (what the private Library does) into finished design images, using the same image-generation workflow that produced the portfolio designs D1–D11 (`DESIGN_PROMPT_PLAN.md`).
This file is the method and the rules. **The prompts themselves are given in chat one at a time when you say "go ahead" / "next".**

---

## 0. What we are designing and why it is different

The portfolio was a **stage**: it is dark and cinematic, there is one thing per screen, and motion carries a story.
The Library is a **workshop**. It is the same world, but you come here to _work_:

- it is denser and calmer
- the information is scannable
- motion is functional and quick

The design challenge is to make the Library feel like the backstage of the portfolio, not a generic SaaS dashboard bolted onto it.

**The rule for the Library, in one line:** _Same dark room, lights turned up on the shelves. Find it by the job, know it at a glance, understand it in one page._

### Goals (what every screen must achieve)

| #   | Goal                              | What it means in the design                                                  | How we check it                                                                                   |
| --- | --------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| G1  | **Task-first**                    | "What are you making today?" and the task doors are the first thing on Home  | Doors are above the fold on desktop and mobile                                                    |
| G2  | **Recognisable at a glance**      | Every card has an image, a category colour and a single recall sentence      | You can tell 6 cards apart without reading titles                                                 |
| G3  | **Understood in one page**        | The detail page leads with "When to reach for it", then the rest             | It answers what, why, when, when not, cost and alternatives without scrolling more than 2 screens |
| G4  | **Search is always one key away** | ⌘K bar on every screen; results grouped by type                              | It is visible in every frame                                                                      |
| G5  | **Trust signals are visible**     | Pricing, licence, freshness dot and ⚠ warnings sit on the card itself        | No card hides a warning                                                                           |
| G6  | **Belongs to the portfolio**      | Same palette, three type voices, radius, hairlines, signature                | Side by side with D1 it looks like the same studio                                                |
| G7  | **Calm density**                  | More per screen than the portfolio, but nothing like a cluttered admin panel | Uses hairlines and air instead of boxes in boxes                                                  |
| G8  | **Works one-handed on a phone**   | Bottom bar, swipe rows, bottom sheets                                        | Mobile frame shows all four                                                                       |

---

## 1. Design rules (the Library's style lock)

These go into every prompt (block 4) together with the accepted portfolio sheet `RESULT-D1.png`.

**Inherited from the portfolio, unchanged:**

- Background: void `#0B0B0C`. Surfaces: `#141416` and `#1C1C1F`. Hairlines: `#2A2A2E`. Text: bone `#EDEAE4`. Secondary text: mute `#8A8A8F`.
- **Type voices:**
  - Instrument-style tall serif for page titles and item names on the detail page
  - Inter-style grotesk for body text and recall sentences
  - DM Mono-style for labels, counts, badges and key hints, in UPPERCASE with tracking
  - the handwritten "Moses" signature, which appears only on the gate and in the footer
- **Radius:** 6 px for pills and badges, 12 px for small cards, 20–24 px for big cards and sheets, 32 px for the gate panel.
- Hairline dividers. No drop shadows. Glass (blurred surface) only for overlays: the search palette and bottom sheets.

**New for the Library:**

- **Category accent colours**, used only on chips, door tiles, the 2 px top edge of each card and generated covers. Never as large fills.

  | Category             | Colour           |
  | -------------------- | ---------------- |
  | Design               | pink `#FF4FA3`   |
  | Web                  | cyan `#3EC8FF`   |
  | Motion/3D            | orange `#FF6A2B` |
  | AI                   | lilac `#B88CFF`  |
  | Dev                  | yellow `#F2FF3D` |
  | Career/Money         | green `#4ADE80`  |
  | Learning/Books/Films | bone             |

- **Freshness dot:** green (checked < 90 days), amber (< 180 days), grey (old, or the fetch failed).
- **Warning style:** a thin orange-red left border, a ⚠ mono label and a short sentence. It is never a big red box.
- **Image treatment:** card images sit in full colour at 90% brightness. This differs from the portfolio's grey-until-hover, because recognition matters more here. Generated covers are a big serif initial on the category colour at 12% opacity, with the favicon in the corner.
- **Density:** a 12-column grid with 24 px gutters on desktop. Cards come in 3 sizes: door tile, standard card (image 16:10 above text) and list row (48 px tall).
- **Motion** is shown only in the storyboards. It is quick (150–300 ms) and functional. The particles appear only on the gate.

**Banned in every prompt:**

- gradients, except the gate's particle glow
- drop shadows
- stock-photo people
- emoji used as icons (the only allowed glyphs are ⚠, ★, ↗, ⌘)
- lorem paragraphs
- dashboard clichés: KPI number tiles, pie charts on Home, a sidebar full of icons
- copying names, logos or photos from the reference sites
- invented tool logos (use generic marks and generated covers)

---

## 2. Anatomy of every prompt

This is the same 9-block template as `DESIGN_PROMPT_PLAN.md` §2:

1. **Role and output:** a senior product designer making ONE hi-fi mockup, with the aspect ratio stated. No device frame, unless it is the mobile set.
2. **Attachments map:** "Image 1 = accepted portfolio design system (the source of truth for style)…". Each attachment has a single job.
3. **Concept line:** the rule for the Library from §0.
4. **Style lock:** the rules from §1.
5. **Layout, top to bottom:** every element with its position, its size relative to the frame, and its spacing.
6. **Exact text:** all visible words in quotes. These use **real entries from your Tools folder** (Remotion, BiRefNet, HyperFrames, taste-skill, _This Is Marketing_…), so the designs show real content, not placeholders.
7. **Imagery:** what each card image shows, using a short description of the real tool's look ("dark code-editor screenshot with a purple timeline").
8. **Interaction state shown**, e.g. "the cursor is over the 'Make a launch video' door; three images fan out behind it."
9. **Negative list:** the banned list from §1, plus anything specific to that frame.

---

## 3. Moodboard: which tile for what

The moodboard tiles are listed in `Inspiration/moodboards/LEGEND.md`. Your accepted portfolio designs are named D1–D11.

| Library need                                  | Reference                                               | Take only                                           |
| --------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| Overall style source of truth                 | **RESULT-D1** (design system)                           | everything: type, palette, radius, pills, hairlines |
| Index lists, numbered rows, arrows            | **dao D8** (catalogue list), **RESULT-D7** (work index) | row rhythm, numbering, year/meta columns            |
| Hairline UI with small colour accents         | **dao D11**                                             | how little colour is needed                         |
| Filter tabs plus image cards                  | **rowan R11** (blog)                                    | tab bar and card grid                               |
| Rows that scroll sideways, superscript counts | **adrian A1**, **RESULT-D3**                            | "Pinned⁰⁸"-style counts, horizontal rails           |
| Case-study page with a meta column            | **adrian A3**, **RESULT-D6**                            | detail page: title, meta column, sections           |
| Calm lists, stats and schedule                | **daylight L3**                                         | the stepper/pipeline in the task view               |
| Navigation as an object                       | **daylight L1**                                         | the door tiles as objects, not buttons              |
| Overlays and bottom sheets                    | **RESULT-D9**                                           | search palette, sheets                              |
| Particles, opening sequence                   | **RESULT-D2**, **dao D1/D2**                            | the gate only                                       |
| Phone grammar                                 | **RESULT-D10**, **dao D12–D15**                         | mobile frames                                       |
| Motion storyboard format                      | **RESULT-D11**                                          | storyboard layout                                   |

Rule: **at most 5 attachments per prompt**: D1 + LIB1 + up to 3 references. Image 1 is always `RESULT-D1`. From prompt 2 on, the accepted Library system sheet (**LIB1**) is attached as well.

---

## 4. The prompt list (12 core, 4 optional)

Each prompt has its own folder in `Inspiration/prompts/`, ready to use. The attachments are already copied in and numbered in the order the prompt refers to them. Save each accepted result in its folder as `RESULT-LIBn.png`.

### Core

| #      | Folder                    | Frame                                                                                                                                                                                                                                                                                                                                                                                                                        | Size | Attach (in order)                                        | What it settles                                                    |
| ------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------- | ------------------------------------------------------------------ |
| **1**  | `lib-01-system-extension` | **Library system sheet:**<br>• the 7 category accent chips<br>• badges (pricing, status, licence, ★ stars)<br>• freshness dots<br>• ⚠ warning strip<br>• 3 card sizes (door tile, standard card, list row)<br>• card variants by kind (tool, repo, prompt, book, film, guide)<br>• generated cover<br>• search bar<br>• filter chips (off, on, stacked)<br>• lens switcher<br>• view toggle<br>• bottom bar<br>• avatar menu | 3:2  | D1, D7, dao, rowan                                       | The Library's visual language. **Every later prompt attaches it.** |
| **2**  | `lib-02-gate`             | **Gate triptych:**<br>(a) logged-out `/library`: particle "closed book", "The Library.", real counts, Sign in<br>(b) sign-in panel: GitHub and email link<br>(c) "This room is private" denied page                                                                                                                                                                                                                          | 3:2  | D1, D2, D9, dao                                          | The way in                                                         |
| **3**  | `lib-03-home`             | **Library Home:**<br>• top bar<br>• "What are you making today?"<br>• task-door row, with a hover fan-out on one door<br>• Pinned rail<br>• Rediscover with shuffle<br>• Recently added<br>• Needs attention<br>• Browse strip                                                                                                                                                                                               | 2:3  | LIB1, D1, D3, daylight                                   | G1, G2                                                             |
| **4**  | `lib-04-search`           | **⌘K search overlay:**<br>• the query "remove backgr"<br>• grouped results (Tasks / Tools / Prompts / Guides)<br>• highlighted row<br>• key hints<br>• "Nothing found" mini-state inset                                                                                                                                                                                                                                      | 3:2  | LIB1, D1, D9, dao                                        | G4                                                                 |
| **5**  | `lib-05-task-view`        | **Task view "Make a launch video"**: 4-stage pipeline (Plan / Make / Sound / Finish), filter chips, and a Compare toggle. Shown in **two halves**: the top half is the pipeline, the bottom half is the compare table.                                                                                                                                                                                                       | 2:3  | LIB1, D1, D7, adrian, daylight | G1, comparing tools                                                |
| **6**  | `lib-06-browse`           | **Browse:**<br>• left category tree in plain words<br>• lens tabs<br>• stacked filter chips<br>• sort control<br>• Grid / List / Table toggle<br>• grid of image cards<br>• "142 of 637" counter<br>• an inset showing the same results in List mode                                                                                                                                                                         | 3:2  | LIB1, D1, D7, rowan                                      | Exploring, filtering                                               |
| **7**  | `lib-07-detail`           | **Detail page for a tool (Remotion):**<br>• hero image with title, recall and badges<br>• sticky actions<br>• "When to reach for it" first, with Avoid-when<br>• What it is / Why it matters<br>• Strengths vs Limitations<br>• pricing<br>• Alternatives rail<br>• Appears in tasks<br>• Where I found it<br>• My notes<br>• Prev/Next                                                                                      | 2:3  | LIB1, D1, D6, adrian                                     | G3, G5                                                             |
| **8**  | `lib-08-detail-variants`  | **Variant sheet** (top of each detail page):<br>• Repo: GitHub strip, Clone<br>• Prompt: copy block with fillable [PLACEHOLDERS]<br>• Guide: Keep/Skip/Verify verdict<br>• Book: cover, key ideas, "Where to get it"<br>• Film: poster, Watched<br>• Warning entry (Scantrader "Avoid")                                                                                                                                      | 3:2  | LIB1, D1, D6, rowan                                      | Each kind of item has its own page shape                           |
| **9**  | `lib-09-collections`      | **Collection sheet:**<br>• prompts grid with the career **chain**<br>• video notes with Distilled/Queued tabs<br>• book shelf<br>• film poster wall<br>• job tracker table (owner only)                                                                                                                                                                                                                                      | 3:2  | LIB1, D1, D7, rowan, daylight       | Things that aren't tools                                           |
| **10** | `lib-10-owner-states`     | **Owner and states sheet:**<br>• Inbox (paste a link, list of drafts)<br>• pin, used, ★ and flag controls<br>• Needs-attention list<br>• empty states (no results, nothing pinned)<br>• error states (image missing, which shows the generated cover; fetch failed, which shows a grey dot)<br>• loading skeleton cards<br>• guest view with an "Invited · read-only" badge                                                  | 3:2  | LIB1, D1, D9, dao                                        | Every edge case                                                    |
| **11** | `lib-11-mobile`           | **Mobile set, 5 phones:**<br>• Home with a swipeable doors row and the bottom bar<br>• search sheet<br>• task view as a vertical stepper<br>• detail page<br>• filters as a bottom sheet                                                                                                                                                                                                                                     | 3:2  | LIB1, D1, D10, dao                                       | G8                                                                 |
| **12** | `lib-12-motion`           | **Motion storyboards:**<br>• row A: gate, where the book opens and you land on Home<br>• row B: door hover fan-out, then click into the task view<br>• row C: card click, where the image grows into the detail hero (shared element)<br>• row D: ⌘K opening, then type, then enter                                                                                                                                          | 3:2  | LIB1, D1, D11, D2                                        | Animation spec for the build                                       |

### Optional (only if a detail needs closer study)

| #   | Frame                                                                                                         | When                                       |
| --- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 13  | Door-tile art study: 3 treatments (image fan, accent outline, illustrated object in the style of daylight L1) | If the doors in #3 feel like plain buttons |
| 14  | Generated-cover study: 6 covers across categories                                                             | If #1's covers look cheap                  |
| 15  | Public teaser `/library/about`: blurred cards and counts                                                      | Only if you turn the teaser on             |
| 16  | Table-density close-up: compare table and job tracker                                                         | If the tables in #5 or #9 are cramped      |

**Expected total:** 12 prompts, each with about 2–3 edit follow-ups, plus 0–4 optional prompts.

---

## 5. Workflow (each prompt)

1. **Start one new ChatGPT chat for the whole Library series.** If it gets long, start a new chat and attach `RESULT-D1` and `RESULT-LIB1` again.
2. Open the prompt's folder and attach its images **in filename order** (1-, 2-, 3-…). The prompt calls them Image 1, Image 2…
3. Paste the prompt and generate.
4. Check the result against §6. Fix problems with one-line edits in the same chat: _"Keep everything identical. Only change: …"_. Make one change per follow-up.
5. Save the accepted image as `RESULT-LIBn.png` in that prompt's folder. **After #1, copy `RESULT-LIB1.png` into every later lib folder** as the second attachment. The prompts will tell you this.
6. Send me the result. I adjust the next prompt to match it.

---

## 6. Review checklist (every Library result)

- [ ] It looks like the same studio as D1: near-black background, the three type voices, the same radius and hairlines
- [ ] Category colour appears only on chips, the card's top edge, doors and covers; there are no big coloured fills
- [ ] Every card shows an image (or generated cover), title, one recall sentence, a pricing badge and a freshness dot
- [ ] ⚠ warnings are visible on the card where one applies
- [ ] The search bar or ⌘K hint is visible
- [ ] It is denser than the portfolio but still has air: no boxes inside boxes, no KPI tiles, no icon sidebar
- [ ] Real item names are spelled correctly (Remotion, HyperFrames, BiRefNet, taste-skill, ElevenLabs…)
- [ ] The interaction state the prompt asked for is visible
- [ ] Nothing is copied from the references: no "Rowan", "DAO", "Adrian", no real tool logos invented
- [ ] Matches the accepted LIB1 sheet (from prompt #2 onward)

---

## 7. Content: already settled, nothing needed from you

All text comes from your Tools folder: real tool names, recall lines, counts (637 tools, 26 prompts, 16 guides, 14 video notes, 97 films, 2 books, 46 jobs), and the 17 task doors in `LIBRARY_PLAN.md` §5.

Optional, if you want it:

- your own pinned favourites, so the Pinned rail shows your real top 8
- any task doors you want renamed

---

## 8. After the designs

The accepted `RESULT-LIB1…12` images become the visual spec. `LIBRARY_PLAN.md` is the behaviour spec. The build follows the phases in `LIBRARY_PLAN.md` §14 and starts with the data pipeline and the auth gate.
