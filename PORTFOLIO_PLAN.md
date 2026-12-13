# Moses — Portfolio Concept & Blueprint

> A dark, cinematic portfolio that opens on a particle portrait, reads vertically like an editorial magazine, and turns sideways when you reach the work.
> **Concept and structure only.** Exact colour values, spacing and type sizes are set in the design phase. Every reference below points to files in `Inspiration/`.

---

## 0. The pattern in what you like

Laid side by side, your picks follow five rules:

| You liked | From | The rule underneath |
|---|---|---|
| Black canvas, particles, sideways scroll | DAO | **The work is shown like a stage.** Dark room, light on the work. |
| Rounded corners, sideways work strip, the font | Adrian Cole | **Softness on a hard structure.** Strict grid, rounded objects. |
| A photo in the hero, the cursor, the serif + handwritten wordmark, the colour palette | Rowan Monroe | **A human signature.** One personal, hand-made gesture among the clean parts. |
| Daylight Dial (taste only) | Daylight Dial | **The navigation is itself an object you play with** (the clock dial of works). |
| The section list (Abdullah image) | Abdullah | **A clear story for whoever is hiring.** Who, what, proof, how to hire. |

**The rule for this portfolio:**
> *A dark stage (DAO) holding soft, rounded objects (Adrian), signed by hand (Rowan), told in a story a recruiter can follow (Abdullah).*

Every decision below is checked against that sentence. A feature that serves none of the four doesn't ship.

---

## 1. Design language: the theme that holds everything together

### 1.1 Atmosphere
- **Base:** near-black, like DAO (`Inspiration/screenshots/01–13`). Every page sits on it, including the project details.
- **Colour is something you earn.** As in DAO, everything rests in greyscale, and colour appears **only on the work, and only where you are paying attention**: under the cursor, on the card in front, on hover. Rowan's palette (`rowanmonroe/home--desktop--section-*`, `work--desktop--hero`) supplies the colours that show up: electric yellow, hot pink/magenta, sky/cyan blue, lilac, plus warm skin and orange tones. On black they turn from "pastel editorial" into "neon at night".
- **One accent per project.** Each project owns one of the palette colours. Its card, detail page header, cursor tint and progress line all take that colour. The site stays dark, and every project gets its own light. (Rowan gives each work page its own background colour: yellow "Our Works", cyan "Moments In Between". We do the same, but as a light washing over black, not a full flood of colour.)

### 1.2 Typography (three voices)
| Voice | Role | Source |
|---|---|---|
| **Editorial serif**, condensed and tall (Instrument Serif family) | Big headings: "Work¹⁴", "About", project titles, the hero line | Rowan and Adrian both use **Instrument Serif** |
| **Clean grotesk** (Inter / Inter Display) | Body text, navigation, buttons | Adrian, Rowan |
| **Mono, small caps** (DM Mono) | Labels, meta, numbers, years, "CONTACT US"-style UI | Rowan (`DM Mono`), DAO's small caps |
| **Handwritten signature** | The **"Moses" wordmark** and one or two accent words in the hero ("the art of" → e.g. "the craft of") | Rowan's wordmark + yellow script (`Mynerve`-style) |

Rules:
- **Superscript counts** next to section titles: "Work¹⁴", "Services⁰⁴" (Adrian).
- Serif for **meaning**, mono for **data**, handwriting for **the person**. The handwriting appears at most twice per screen.

### 1.3 Shape
- **Rounded corners everywhere content sits** (cards, images, buttons, sheets), with one shared radius scale (Adrian). DAO's glass panels get these rounded corners too, which is exactly what you asked for.
- **Hairlines, not boxes.** Thin 1px seams and dividers (DAO's rail, Adrian's lists) rather than heavy borders or shadows.
- **Glass:** the panels that float over the work (rail, info box, menus) are frosted dark glass with a light top edge (DAO).

### 1.4 Motion principles
1. **Scroll is the main control.** It drives the particle opening, the sideways strip and the reveals.
2. **Springs, not timers,** for anything the user drives (wheel, drag, cursor), like DAO's spring-on-wheel opening. **Timed cross-fades** for changes between sections.
3. **Two moves, never one at once** (from DAO's rail comments): close, then open. Never morph everything at the same time.
4. **Text arrives line by line** (mask reveal), images **settle in from 1.04× scale**.
5. **Reduced motion:** particles become a still dotted portrait, the sideways strip becomes a normal vertical grid, and cross-fades become instant cuts.

### 1.5 The cursor (Rowan + DAO)
- Desktop only. A small **crosshair "+"** (Rowan's hero has these) that follows on a spring.
- **Changes by context:**
  - Hero: a capsule that says **"scroll"** (DAO page 1)
  - Project strip: grows into a disc that says **"drag"** / **"view"**
  - Over a project image: becomes a **lens**. Inside the lens the image is in colour, outside it's grey (DAO colour pool).
  - Links: shrinks to a dot, and the link's arrow rolls (Rowan's "Arrow Roll / Label Roll" hover)
- Touch: there is no cursor. A held finger opens the colour pool (DAO phone behaviour).

---

## 2. Site map (routes)

```
/                         Home — the full story, one long vertical page with a sideways section
/work                     Work index — every project, as a list or a grid
/work/[slug]              Project detail — case study for one project
/services                 What I offer, how to hire me (optional: can stay a Home section)
/about                    Longer story: journey, education, tools, beyond work
/writing                  Blog/notes index (optional, phase 2)
/writing/[slug]           Article
/contact                  Contact page (Home footer also has it)
/404                      Lost page — particle face "dissolves"
```

The minimal first release is `/`, `/work/[slug]`, `/about` and `/contact`. `/services` and `/writing` start as sections on Home and become pages once there's enough content.

---

## 3. Navigation (global)

```
┌──────────────────────────────────────────────────────────────────────┐
│ MENU ≡            moses (handwritten)                   CONTACT ↗     │   ← Rowan's header grammar
└──────────────────────────────────────────────────────────────────────┘
  (left index, DAO)                                   (right: socials, Adrian)
  01 ─                                                 GitHub
  02                                                   LinkedIn
  03                                                   Behance/Dribbble
                                                       X / Instagram
```

- **Header:** three points (Rowan). MENU on the left, the handwritten **Moses** wordmark in the centre (it always links home), and CONTACT on the right. Small mono caps. The header fades to transparent over the hero and becomes frosted glass once you scroll.
- **MENU opens a full-screen overlay** on black: huge serif links (Work, Services, About, Writing, Contact), each with a superscript count. Hovering a link shows a small preview image that follows the cursor. Mono footer: email, location, local time.
- **Section index** (DAO's "01" bottom-left): a small mono number for the current section, `01 / 08`, bottom-left on Home.
- **Progress hairline:** a thin line at the very top in the current project's accent colour.

---

## 4. Home `/` — section by section

The page is vertical. **Only the Work section turns sideways.**

```
  ┌───────────────────────────────┐
  │ 01 OPENING  (particle portrait)│  pinned; scroll builds the face
  ├───────────────────────────────┤
  │ 02 INTRO / MANIFESTO           │  vertical
  ├───────────────────────────────┤
  │ 03 SELECTED WORK  ───────────► │  pinned; vertical scroll → horizontal travel
  │    [card][card][card][card]... │
  ├───────────────────────────────┤
  │ 04 SERVICES                    │  vertical
  │ 05 HOW I WORK                  │
  │ 06 EXPERIENCE / JOURNEY        │
  │ 07 TOOLS & CAPABILITIES        │
  │ 08 BEYOND THE WORK (+ writing) │
  │ 09 MARQUEE                     │
  │ 10 CONTACT FOOTER              │
  └───────────────────────────────┘
```

### 01 · Opening: the particle portrait (DAO × Rowan)
- **First frame:** black, with the handwritten **Moses** in the centre (DAO first shows only the mark). A capsule cursor and a small "scroll" cue at the bottom.
- **On scroll** (pinned, about 1.5 screens of travel, driven by a spring):
  1. Points of light drift in from black (DAO bloom, `screenshots/02–04`).
  2. They gather into **your face**, built as a dot field from your photo. Brighter pixels get more or larger dots.
  3. When it's complete, the **cursor pushes the points** like wind. They scatter around the pointer and spring back.
  4. Hero text lines arrive the way Rowan's do: a small mono intro top-left ("I'M MOSES, A DEVELOPER/DESIGNER BUILDING …"), then the large serif line with one handwritten word in the accent colour, e.g. *the craft of* **Building Things People Use**. Then a pill button **"See the work →"** (Rowan's "LET'S START WORK →").
  5. Crosshair "+" marks are scattered over the photo field (Rowan).
- **Leaving:** the face loosens into a drifting particle cloud that stays faintly behind the next section, so the opening never hard-cuts.
- **Phone:** a portrait crop, fewer points (about a third), and the face assembles automatically after load with no need to scroll.
- **Fallback** (no WebGL, reduced motion): a still, dithered dot portrait. Rowan's "Dither Image" effect is exactly this look.

### 02 · Intro / manifesto
- One large serif statement, centred, revealed line by line (Rowan: "I Transform Creative Ideas Into Expressive Imagery Shaped By Mood, Movement, And Intention."). Yours would be something like: *"I turn rough ideas into products that are fast, clear and a pleasure to use."*
- A small mono button "READ ABOUT ME →" in the accent colour (Rowan's pink pill).
- Optional: a full-width image band below, like Rowan's lilac crop, using a "wave" distortion on hover (Rowan's "Wave Image").

### 03 · Selected Work: the sideways strip (the feature that must stay)
This is the core of the site, and it merges three references:

- **Mechanics:** the section **pins** when it reaches the top. Further vertical scrolling (wheel or trackpad) moves the strip **sideways**. When the last card passes, the pin releases and vertical scroll carries on. Drag and swipe also work, with momentum. Arrow keys move one card at a time.
- **Header** (Adrian): a big serif **"Work¹⁴"** top-left with the count as superscript, and links/filters top-right (All · Web · Mobile · Design · Open Source).
- **Cards** (Adrian's strip, `adriancole/home--desktop--section-01`): rounded image cards of **different heights**, sitting on a shared baseline, with the title and year in small text under each. The card in focus grows slightly and turns to colour, while the rest stay grey (DAO).
- **Counter + rail** (DAO): bottom-left "03 / 14" in mono. Bottom-right, the **rail**: one thin sliver per project in a frosted rounded bar. Clicking a sliver jumps the strip to that project, and the active sliver lights up in its accent colour.
- **Hover:** the cursor becomes a lens with **"view"**. The image shows its colour pool. A short muted video loop plays if the project has one (DAO: only the card in front plays).
- **Click → project detail.** On desktop, the clicked card **grows into the page** (shared-element transition). The image expands to the full-screen hero of `/work/[slug]`, so you never feel you left the stage.
- **Last card** = "All projects →" (Daylight Dial's "All projects" pill), linking to `/work`.
- **Phone:** the same strip, swiped sideways with snap points, no pinning. One card is 85% wide so the next one peeks in.

### 04 · Services: "Ways to work together" (Abdullah + Rowan)
- Three or four rounded dark cards: title in serif, two-line description, a mono "FROM $X" price or "ON REQUEST", and a circular arrow button.
- Hovering a card makes its accent colour light it from the inside (a radial glow at the cursor, the same colour-pool idea).
- Examples: **Web apps · Mobile apps · Design systems/UI · Consulting/Audits**.
- Clicking opens a **bottom sheet** (DAO's "live / resonance" sheet that rises from the foot) with scope, process, deliverables, timeline and a "Start a project" button. On phone it's a full-screen sheet.

### 05 · How I work
- Three steps (Abdullah: "Think Beyond the Brief / Make Ideas Clear / Build & Improve") as tall rounded black-and-white image cards with a numbered mono label.
- They can follow Adrian's About "Approach" list: **Discover → Define → Design → Build → Refine → Ship.** Scrolling highlights each step in turn (a sticky list on the left, changing image on the right).

### 06 · Experience / journey
- Filter tabs in mono (All · Engineering · Design · Leadership), like Abdullah.
- Each role is a row, not a big card: **year range (mono) · role (serif) · company · one line**. Hovering shows the company's logo or a photo floating by the cursor (Daylight Dial's thumbnails following the dial).
- Education folds into the same timeline with an "EDU" tag. Optional: a "View full CV ↓" pill.

### 07 · Tools & capabilities
- Abdullah's floating clusters, made darker: tool logos as small rounded monochrome tiles around a centred serif title. They are greyscale and tint to their brand colour on hover.
- Grouped by mono labels: **BUILD · DESIGN · DATA · SHIP**.
- Alternative (calmer): Adrian's 4-column capability lists in mono. Pick one in design.

### 08 · Beyond the work + writing
- A text block beside a photo collage with rounded tiles (Abdullah's "Beyond the Work"): community, awards, speaking, open source.
- If writing exists: two or three article rows (serif title, mono date and reading time) and "All writing →".
- **Testimonials** (Rowan's "Quote Box / Quote Mark"): large serif quote, small mono name and role. Rotates on a timer and on drag.

### 09 · Marquee
- A slow, endless band of large serif words separated by "·" (Abdullah's "Deep Research · Coffee · Flow State"), on black with one word in the accent colour. Speed follows scroll velocity and direction.

### 10 · Contact footer: "the last frame"
- The particle face **returns, smaller**, at the bottom. The opening and the ending rhyme.
- Big serif line, e.g. *"Good ideas. Bad ideas. All welcome."* (Abdullah), plus **"Let's talk ↗"** and **"Copy email"**. The copy button confirms with "Copied ✓" and also opens a mailto, like DAO.
- Mono row: socials, location and local time ("Kigali · 14:02"), availability status ("Available for work" with a pulsing green dot).
- A huge handwritten **Moses** across the bottom edge, cropped by the viewport.

---

## 5. Work index `/work`

- Header: serif **"Work¹⁴"** with filters (All · Web · Mobile · Design · Open Source) on the right, plus a **view toggle in two modes**:
  1. **List** (DAO catalogue, `screenshots/14, 27`): numbered rows `01 · NAME · one-line description · stack · YEAR · ↗`. Hovering a row shows its image following the cursor and lights the row in its accent colour.
  2. **Grid** (Rowan "Our Works", `rowanmonroe/work--desktop--full.png`): staggered rounded images of mixed sizes with the title and year under each.
- Optional third mode, inspired by Daylight Dial (`daylightdial/home--desktop--hero.png`): **Dial**, with project thumbnails arranged in a ring and a hand that points at the selected one. It's a playful view, not a required one.
- Filtering animates by re-ordering (FLIP), not hard reloads.

---

## 6. Project detail `/work/[slug]`

Mixes Adrian's case page (`adriancole/projects_arc--desktop--full.png`) with Rowan's (`work_moments-in-between`), on black.

```
┌──────────────────────────────────────────────────────────────┐
│ [header]                                                      │
│  Project Name²⁰²⁶ (serif + superscript year)                 │
│  ─────────────────────────────────────────────────────────── │
│  HERO MEDIA (full bleed, rounded, the card you clicked)      │
├──────────────────┬───────────────────────────────────────────┤
│ CLIENT  ...      │ Overview paragraph (2–4 lines)            │
│ ROLE    ...      │                                            │
│ STACK   ...      │ [Live site ↗]  [Source ↗]                 │
│ YEAR    ...      │                                            │
├──────────────────┴───────────────────────────────────────────┤
│ Problem → Approach → Solution → Result   (sticky chapter nav) │
│ media gallery: rounded, 1-up / 2-up alternating (Adrian)      │
│ key numbers: big serif figures + mono labels                  │
│ process / tech notes, code snippets                           │
│ quote from the client                                         │
├──────────────────────────────────────────────────────────────┤
│ NEXT PROJECT → (full-width card in next accent colour; hover  │
│ starts it; click grows into the next project — endless loop)  │
└──────────────────────────────────────────────────────────────┘
```

- The **accent colour** of the project tints the header glow, the links, the progress hairline and the cursor.
- **Meta column** in mono labels and grotesk values (Adrian's "Client / Field / Deliverable").
- **Chapters** are a sticky mini-index on the left: Problem · Approach · Solution · Result. The active chapter is highlighted.
- **Gallery** images turn from grey to colour as they enter the viewport.
- **Quick view (optional):** on Home, a long-press or the "i" button on a card opens a **DAO-style sheet** that rises from the foot (summary, stack, links) without leaving the strip. The detail page is the full version.
- **Back:** "← All work" top-left, and Esc on desktop. Coming back from a detail page returns the strip to the same card.

---

## 7. About `/about`

- Serif **"About"** with a portrait. The portrait is the dotted particle face in **still** form, and the cursor gently scatters it.
- A long-form paragraph (Adrian), then a 4-column mono grid: **Capabilities · Selected clients · Approach · Contact** (`adriancole/about--desktop--full.png`).
- **Journey:** experience plus education, as a vertical timeline. The year sticks on the left while its entries scroll by.
- **Tools:** the full list.
- **Beyond the work:** photos, community, awards.
- **CV download** pill.

## 8. Contact `/contact`
- Big serif line, a short form (name, email, project type as pills, budget as pills, message), and email/socials next to it.
- **Validation and spam protection at the server** (trust boundary). Success replaces the form with a handwritten "Thank you".
- Calendar link ("Book a call ↗"), like Abdullah's "Book a Free Meeting".

## 9. 404
- Your particle face **dissolves into scattered points**, with "Lost in the noise." and "Back home →". Moving the cursor pulls the points briefly back together.

---

## 10. Click-through flow

```mermaid
flowchart TD
  A[Land on /] --> B[01 Opening: black + Moses mark]
  B -- scroll --> C[Particles form face, hero text arrives]
  C -- "See the work" / scroll --> D[03 Work strip pins]
  D -- vertical scroll / drag --> D2[Strip moves sideways, card in focus turns colour]
  D2 -- click rail sliver --> D2
  D2 -- click card --> E[/work/slug: card grows into hero/]
  D2 -- last card 'All projects' --> F[/work index: list | grid | dial/]
  F -- click row --> E
  E -- Next project --> E
  E -- back / Esc --> D2
  D2 -- strip ends, pin releases --> G[Services]
  G -- click service --> S[Bottom sheet: scope, process, CTA]
  S -- Start a project --> K[/contact/]
  G --> H[How I work → Experience → Tools → Beyond → Marquee]
  H --> I[Footer: face returns, Let's talk / Copy email]
  I --> K
  MENU[MENU overlay from anywhere] --> F & J[/about/] & K & W[/writing/]
```

---

## 11. Content model (what each project needs)
`slug · title · year · accent colour · one-liner · category tags · role · client · stack[] · cover image (+ optional muted loop video) · gallery[] · problem / approach / solution / result text · metrics[] · links (live, source) · quote?`

Start with plain TypeScript/MDX files in the repo: no CMS until there are more than about 15 projects.
`shortcut: content in repo files, move to a headless CMS only if non-developers must edit`

---

## 12. Responsive rules
| | Desktop ≥1024 | Tablet 768–1023 | Phone <768 |
|---|---|---|---|
| Opening | Scroll-driven, full points | Same, fewer points | Assembles automatically, portrait crop, about ⅓ of the points |
| Work strip | Pinned, vertical→horizontal | Pinned, plus touch swipe | Native swipe carousel, snap, 85% cards |
| Cursor | Custom, contextual | None | None, a held finger opens the colour pool |
| Rail | Frosted bar, bottom-right | Same | Hairline ticks down the right edge (DAO phone) |
| Menu | Overlay | Overlay | Overlay plus bottom CTA bar |

Screenshots for each size are in `Inspiration/<site>/*--desktop|tablet|phone--*.png`.

---

## 13. Accessibility & performance (non-negotiable)
- Every sideways region can be scrolled with the keyboard, has labelled previous/next controls and announces "Project 3 of 14".
- `prefers-reduced-motion` is respected everywhere (see 1.4). The particle canvas is `aria-hidden` and the portrait has real alt text.
- Contrast: body text on black meets AA. Greyed-out work is decorative only, and the titles stay full contrast.
- The particle field loads **after** first paint, and nothing is fetched until the first scroll (DAO does this). Images are lazy-loaded except the card in front and the next one. Video plays only on the card in front.
- Target: LCP under 2.5s on a mid-range phone. The hero text is HTML, not drawn on the canvas.

---

## 14. Likely technical direction (to confirm at build time)
- **Next 16 App Router** (already installed; read `node_modules/next/dist/docs/` first, per AGENTS.md) and **Tailwind v4** (already installed).
- Fonts through `next/font`: Instrument Serif, Inter, DM Mono and a handwriting face (or a hand-drawn SVG wordmark, which is better: it's truly yours).
- Particle portrait: a single WebGL points shader (three.js or raw WebGL). Sample your photo into a point texture once at build time.
- Scroll pinning and sideways travel: GSAP ScrollTrigger (free now) **or** CSS `position: sticky` with a scroll-linked transform. Try the CSS route first, since it's less code.
- Page transitions (card → hero): the View Transitions API (Next supports it). Fall back to a cross-fade.
- Only add libraries when the feature is built. None are needed for the plan itself.

---

## 15. Build order (when we get there)
1. Theme tokens, fonts, header/menu, black shell
2. Work strip (the must-have) with real project data and the detail page
3. Particle opening, plus its still fallback
4. Remaining Home sections, then About and Contact
5. Cursor, colour pool, transitions (polish)
6. Accessibility/performance pass, 404, writing

---

## 16. Reference index
| What | Where |
|---|---|
| DAO desktop/phone states, rail, list | `Inspiration/screenshots/01–27` |
| DAO source (cards, rail, colour pool, spring) | `Inspiration/index.html` |
| Chaos piece (attractor, controls) | `Inspiration/index2.html`, `screenshots/21–23` |
| Adrian Cole: strip, case pages, About grid | `Inspiration/adriancole/` (+ `html/`) |
| Rowan Monroe: hero, cursor, palette, work, blog | `Inspiration/rowanmonroe/` (+ `html/`) |
| Daylight Dial: clock navigation | `Inspiration/daylightdial/` (+ `html/`) |
| Abdullah: section order | `Inspiration/74bd8d80e94c2352e71bc2a71252ccec.jpg` |

## 17. Open decisions for you
1. A **photo of your face** for the particle portrait: high-contrast and front-lit works best.
2. **Handwritten wordmark:** a font or your own signature, scanned? (Your signature is stronger.)
3. **Your 4–6 accent colours** from Rowan's palette, and which project gets which.
4. **Services pricing:** show "From $X" or "On request"?
5. **Writing:** launch with it or later?
