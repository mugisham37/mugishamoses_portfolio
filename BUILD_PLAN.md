# Build Plan: from designs to a production portfolio

**Inputs, in order of authority:**
1. `Inspiration/moodboards/D1–D11.png`: *what* it looks like (layout, hierarchy, content)
2. `Inspiration/**/html/*.html` and `Inspiration/index.html`: *how it's made* (exact fonts, easings, glass values, masks, timings)
3. `PORTFOLIO_PLAN.md`: routes, sections, behaviour

**Rule: never guess a value that exists in a reference.** The designs say *where*. The reference HTML says *exactly how*.

---

## 1. Values extracted from the reference HTML (measured, not guessed)

### 1.1 Fonts: all free (SIL Open Font License) Google fonts, so we can self-host them legally
| Role | Font | Found in | Source file |
|---|---|---|---|
| Display serif | **Instrument Serif** 400 + italic | Rowan, Adrian | `fonts.gstatic.com/s/instrumentserif/v5/…woff2` |
| Text sans | **Inter** (variable) / Inter Display | Rowan, Adrian | Google Fonts (same as the Framer copies) |
| Mono labels | **DM Mono** 400/500 | Rowan | `fonts.gstatic.com/s/dmmono/v16/…woff2` |
| Handwriting | **Mr Dafoe** (replaces Mynerve: it matches the approved D2 brush script) | Google Fonts | self-hosted |
| Wordmark | **Herr Von Muellerhoff** (matches the D1 signature) until a scanned signature SVG arrives | Google Fonts | self-hosted |

Implementation: download the latin woff2 files into `src/app/fonts/`, load them with `next/font/local` (self-hosted, preloaded, no layout shift), and expose them as CSS variables `--font-serif / --font-sans / --font-mono / --font-hand`.
- The Framer-hosted copies of Inter are the same font. We take the official Google files, not Framer's CDN.
- Photos and illustrations from the reference sites are **copyrighted and are not copied**. Only code techniques, values and open-licence fonts are.

### 1.2 Motion values
| Token | Value | Source | Used for |
|---|---|---|---|
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | Rowan (17×), plus my D11 spec | Reveals, the card → hero transition |
| `--ease-back` | `cubic-bezier(.34,1.56,.64,1)` | Rowan (84×, the most used) | Button/pill hover, arrow roll (small overshoot) |
| `--ease-lens` | `cubic-bezier(.3,.85,.3,1)` | DAO `--lit` transition | Colour-pool opening/closing |
| `--ease-inout` | `cubic-bezier(.76,0,.24,1)` | Rowan | Menu overlay, page cross-fade |
| Lens open | `1.15s` on `--lit` | DAO | Colour pool |
| Fades | `.35s / .45s / .6s` | DAO | UI fades |
| Spring (wheel → opening) | ≈0.5s to settle (DAO comment: "about half a second") | DAO | Particle opening scrub |

### 1.3 Surfaces (DAO)
```
--glass:       rgba(255,255,255,.028)
--glass-blur:  blur(19px) saturate(1.1) brightness(.58)
--glass-lift:  inset 0 1px 0 rgba(255,255,255,.04)   /* hairline on the top lip only */
--seam:        inset 1px 0 0 rgba(0,0,0,.55)          /* dark seam instead of gaps (rail) */
--grey-work:   grayscale(1) brightness(.44) contrast(1.1)   /* work at rest */
```
**Colour pool (DAO mask):** a full-colour layer over a grey layer, masked with
`radial-gradient(circle var(--lit) at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.92) 42%, rgba(0,0,0,.35) 74%, transparent 100%)`. `--lit` opens to `min(46vw,640px)`. `--lx/--ly` follow the pointer every frame. For video the mask is inverted.

**Rail (DAO):** sliver width `min(var(--key), calc(40vw / var(--n)))`, never wider than about two fifths of the screen.

### 1.4 Shapes (Adrian + D1)
Adrian's actual radii are 10–12px on small UI. D1 asks for 20/24px on cards. **Decision:** `--r-xs 6px`, `--r-sm 12px` (Adrian), `--r-md 20px` (image tiles), `--r-lg 24px` (cards), `--r-xl 32px` (footer panel), `--r-pill 999px`.

### 1.5 Colours (D1, approved)
`void #0B0B0C · surface #141416 · surface-2 #1C1C1F · line #2A2A2E · bone #EDEAE4 · mute #8A8A8F`
Accents: `yellow #F2FF3D · pink #FF4FA3 · cyan #3EC8FF · lilac #B88CFF · orange #FF6A2B · ok #4ADE80`

### 1.6 Still to extract during the build (one section at a time)
Before building each section I open the matching reference HTML and copy its numbers: font sizes and letter-spacing per text style (Framer's `--framer-font-size / --framer-letter-spacing`), gaps, the marquee speed, the hover choreography of Rowan's "Arrow Roll / Label Roll", and its "Wave Image" and "Dither Image" effects. Each value gets a comment saying where it came from.

---

## 2. Stack and dependencies

| Need | Choice | Why |
|---|---|---|
| Framework | **Next 16.4 App Router** (installed) | Read `node_modules/next/dist/docs/` before each feature (AGENTS.md) |
| Styling | **Tailwind v4** (installed), tokens in `globals.css` via `@theme` | One source for colours, type and spacing |
| Animation | **gsap + @gsap/react** (ScrollTrigger, SplitText, Observer: all free) | Pinning, the horizontal scrub, text reveals, timelines |
| Page transitions | **Native View Transitions** (`docs/01-app/02-guides/view-transitions.md`) | The card → hero shared-element transition with no extra library |
| Particles | **Raw WebGL2 point shader** (~200 lines) | DAO does exactly this (`field-points.js`). Add three.js only if raw WebGL becomes messy. |
| Smooth scroll | **None at first.** GSAP `scrub` smoothing is enough. | Add Lenis only if wheel motion feels stepped. |
| Content | TypeScript files in `src/content/` | No CMS until it's needed |
| Contact form | Server Action plus validation (zod, only if needed) | Validated at the server |

**Push-back:** you mentioned anime.js. GSAP covers everything anime.js would do here, and two animation engines mean two timing systems that drift apart. I'm skipping it unless a specific effect needs it.

Fixes to the existing setup:
- `tsconfig` `@/*` → `./src/*` (still points to `./*` since the move to `src/`)
- Replace the Geist fonts and the Create-Next-App page
- `metadata` title/description

---

## 3. Folder architecture (layers build on each other)

```
src/
  app/
    layout.tsx              fonts, <Header/>, <Cursor/>, <MenuOverlay/>, transitions
    globals.css             tokens (@theme), base, utilities (glass, hairline, grey-work, lens)
    fonts/                  woff2 files (self-hosted)
    page.tsx                Home (composes sections)
    work/page.tsx           /work (list | grid)
    work/[slug]/page.tsx    case study (generateStaticParams)
    about/page.tsx
    contact/page.tsx  contact/actions.ts
    not-found.tsx           404 (dissolving face)
  components/
    atoms/        Button(pill+arrowbox) · IconButton · Tag · Label(mono) · Heading(serif+sup) ·
                  Script(hand) · Hairline · StatusDot · Signature(SVG) · Kbd/Index("03 / 14")
    molecules/    FilterBar · ProjectCard · ServiceCard · StepCard · ExperienceRow · ListRow ·
                  StatBlock · Quote · FactsRow · ToolTile · SocialRow · FormField · Toast
    organisms/    Header · MenuOverlay · Rail · WorkStrip · BottomSheet · ProjectGallery ·
                  ChapterNav · Timeline · Marquee · ContactPanel · ContactForm · Footer
    sections/     Hero · Intro · SelectedWork · Services · HowIWork · Experience · Tools ·
                  Beyond · Testimonials · MarqueeBand · ContactFooter     (one per design block)
    effects/      ParticleField(WebGL) · ColourLens · Cursor · Reveal(SplitText) · Magnetic
  lib/            gsap.ts (register plugins once) · motion.ts (ease/duration tokens) ·
                  useMedia.ts (pointer/reduced-motion) · cn.ts
  content/        projects.ts · services.ts · experience.ts · tools.ts · site.ts (email, socials, city)
public/
  images/projects/<slug>/…   portrait/source.jpg (for the particles)   og.png   favicon.svg
```
Rules:
- An atom never imports a molecule; a molecule never imports an organism.
- Sections only compose. They don't style raw elements.
- Every colour, size and ease comes from tokens. No magic numbers in components; a value from a reference gets a `/* from: rowan home */` comment.

---

## 4. Design tokens (`globals.css`)
- `@theme`: colours (§1.5), fonts (§1.1), radii (§1.4), eases (§1.2), and spacing on an 8px scale.
- **Fluid type scale** with `clamp()`, measured from the designs at 1440px and the references:
  `display` (hero, ~160px → 56px on phone), `h1 96`, `h2 56`, `h3 32`, `body 18`, `small 14`, `label 12` (mono, uppercase, letter-spacing ≈ .08em).
  The serif gets tight tracking (−0.02em) and leading ≈ .9, like the Instrument Serif headings in Rowan and Adrian. The exact numbers are confirmed from the reference CSS before Phase 1 ends.
- Utilities: `.glass`, `.hairline`, `.grey-work`, `.lens` (mask vars), `.sup` (superscript count), `.mono-label`.
- `prefers-reduced-motion` and `(pointer: coarse)` switches, set once.

---

## 5. Build phases: one at a time, each ends with a self-review loop

**The loop for every phase:**
1. Read the design image and the reference HTML for that part, and write down the values.
2. Build it.
3. Run `next dev` and take Playwright screenshots at **1440, 834 and 390 px** into `scratch/review/`.
4. Compare them side by side with the D-image and fix spacing, type, colour and states. **Repeat until it matches or beats the design.**
5. Check keyboard use, reduced motion and the console (no errors). Run `next build` (must pass).
6. **Stop and report to you** with screenshots. The next phase starts after your go-ahead.

| Phase | Builds | Design | Reference technique |
|---|---|---|---|
| **0 · Foundation** | tsconfig fix, fonts, tokens, `lib/`, all **atoms**, plus a private `/_kit` page showing every atom | D1 | Rowan type styles, DAO glass |
| **1 · Shell** | Header, progress line, MenuOverlay, Footer, Cursor (crosshair + states) | D2 top, D9-01, D11-C | Rowan header/menu, DAO cursor capsule, Rowan arrow-roll hover |
| **2 · Hero** | ParticleField (photo → points, scroll-driven, cursor push), text reveals, still fallback | D2, D11-A | DAO `field-points` + spring-on-wheel; Rowan hero layout |
| **3 · Selected Work** ⭐ | WorkStrip (pin → horizontal scrub, drag, keys), ProjectCard grey → colour lens, Rail, bottom info bar | D3, D11-B1/C | Adrian strip, DAO colour pool + rail + cross-fade |
| **4 · Home lower** | Intro, Services (+ BottomSheet), How I Work, Experience, Tools, Beyond, Testimonials, Marquee, ContactFooter | D4, D5, D9-02 | Abdullah order, Rowan manifesto/marquee, DAO sheet |
| **5 · Case study** | `/work/[slug]` + card → hero view transition, chapters, gallery, results, next project | D6, D11-B | Adrian case grammar, Rowan title-over-hero |
| **6 · Work index** | `/work` list + grid, filters (FLIP), hover preview | D7 | DAO catalogue, Rowan grid |
| **7 · About** | `/about` with still particle portrait, numbers, 4-col grid, timeline | D8 | Adrian About, Rowan R7/R8 |
| **8 · Contact & 404** | Form with a Server Action and validation, success state, toast, dissolving-face 404 | D9-04/05/06 | Rowan contact |
| **9 · Mobile pass** | Swipe carousel, right-edge tick rail, mobile menu, fewer particles | D10 | DAO phone grammar |
| **10 · Hardening** | Accessibility audit, Lighthouse (performance ≥ 95, LCP < 2.5s), SEO/OG, metadata, sitemap | all | — |

---

## 6. Hard parts: how each will be done
- **Particle face:** at build time (or on first load), the photo is sampled into N points (about 40k on desktop, 12k on phone): brightness becomes size and alpha. A vertex shader takes `uProgress` (scroll, through a spring), `uPointer` (push radius), `uTime` (drift), and moves each point between scattered → cloud → face. One draw call. It sleeps when off-screen. If there's no WebGL or motion is reduced, a dithered PNG of the same face is shown instead.
- **Vertical → horizontal strip:** GSAP ScrollTrigger pins the section with `end = strip width − viewport` and scrubs `x`, `scrub: 0.6` for smoothing. Observer adds drag and swipe with inertia. Arrow keys jump card to card. The focus card is the one nearest the centre, and that sets the rail and the info bar. On phones there's no pin: native `scroll-snap`.
- **Colour lens:** CSS mask variables (`--lx --ly --lit`) set from one shared pointer rAF loop (one loop for the cursor and all lenses), animated with `--ease-lens`.
- **Card → case study:** a `view-transition-name` on the card image and the hero image, following the Next 16 guide. The other cards fade out and part. Going back reverses it and the strip returns to the same card.
- **Cursor:** one fixed element, a spring follow, and states driven by `data-cursor="view|drag|scroll|link"` on the hovered element. Off on touch screens.
- **Text reveals:** SplitText by lines, masked, staggered at `0.08s` with `--ease-out`. Triggered once.

---

## 7. Quality bar (definition of done for every phase)
- Matches its D-image at 1440 (layout, type, spacing, colour), and works cleanly at 834 and 390.
- 60fps scroll on a mid-range laptop. No layout shift. Images through `next/image`.
- Keyboard usable, visible focus ring, labelled controls, AA contrast on all real text.
- Reduced motion respected. No console errors. `next build` passes.
- No copied third-party images or logos; open-licence fonts only.

---

## 8. Needed from you, by phase
| Phase | Item |
|---|---|
| 2 | Front-lit photo of your face (plain background) |
| 3, 5, 6 | Real projects: name, one-liner, year, type, stack, role, links, screenshots |
| 4 | Services and prices, experience/education, testimonials, tools |
| 1, 8 | Email, socials, city; where the form should send to (email service) |
| 0 (optional) | Your own signature scanned for the "Moses" SVG |

Until each arrives, clearly marked placeholders from the designs are used.

**Start:** say "go". I begin with **Phase 0 · Foundation** and stop for your review when it's done.
