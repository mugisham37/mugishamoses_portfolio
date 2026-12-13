# Design-by-Prompt Plan: ChatGPT image generation

How we turn `PORTFOLIO_PLAN.md` and `Inspiration/moodboards/` into finished design images, with the **fewest prompts possible**.
This file is the method. The prompts themselves are given in chat, one at a time, when you say "next".

---

## 1. What the model is good and bad at (and how we work around it)

| Fact about ChatGPT image generation | How we handle it |
|---|---|
| Output sizes are landscape **3:2**, portrait **2:3** or square. It can't draw a 10-screen-tall page in one image. | A page is split into **frames**, each one "screen" or a short scroll. Long pages use **2:3 portrait** to fit about 2 screens. |
| It reads attached images as **whole pictures**. Small yellow tile codes on a big board are hard for it to read. | Attach **site boards** (not the 20k-px master), and always name the tile **by code *and* by visual description** ("tile R1, top-left: pink-cap photo hero with yellow script"). If it still misreads, I crop single tiles out of the boards for you. |
| It follows **exact text in quotes** fairly well, but long paragraphs turn into gibberish. | Real text only for headings, nav, buttons, labels. Body copy is "short placeholder lines". |
| It drifts between generations (fonts, radius, colours change). | **Prompt 1 is a design-system sheet.** Every later prompt attaches the accepted sheet as the source of truth. |
| It edits well inside the same chat ("keep everything, change only…"). | Fix by **follow-up edits in the same conversation**, never by a fresh prompt. Fresh chat = new style. |
| It copies references too literally (logos, faces, brand names). | Every prompt says **"take only [specific quality] from the reference; do not copy its content, photos or brand names."** |
| It can't show motion. | Motion is shown as **storyboards**: a strip of numbered frames with arrows and small notes. |

---

## 2. Anatomy of every prompt (the template I'll fill)

Every prompt I give you follows these 9 blocks, in this order:

1. **Role + output:** "You are a senior web designer at an award-winning studio. Create ONE high-fidelity desktop UI mockup, [aspect], pixel-crisp, no device frame, no browser chrome."
2. **Attachments map:** "Image 1 = … (use only for …). Image 2 = …". Each attachment gets one job.
3. **Concept line:** the rule from `PORTFOLIO_PLAN.md`: *dark stage, soft rounded objects, signed by hand, clear story.*
4. **Global style lock:** background, palette with hex values, the three type voices (serif / grotesk / mono plus a handwritten wordmark), corner radius, hairlines, glass.
5. **Layout, top → bottom (or left → right):** every element in order with position, size relative to the frame, alignment and spacing feel. Nothing is left to chance.
6. **Exact text:** every visible word in quotes.
7. **Imagery instructions:** what each photo or card shows (placeholder project shots, the particle portrait), with lighting and treatment (grey vs colour).
8. **Interaction state shown:** e.g. "cursor is over card 3: card 3 in full colour, others greyscale, cursor is a ring labelled 'view'".
9. **Negative list:** no gradients except where stated, no drop shadows, no stock-photo people, no emojis, no Lorem text blocks, no extra sections, no watermark, no copying names from references.

You don't edit prompts. You attach the listed images, paste, generate and send me the result if anything drifts.

---

## 3. Which moodboard to attach for what

| Need | Attach | Tiles that matter |
|---|---|---|
| Darkness, particles, rail, colour-under-cursor, project cards | `1-dao.jpg` | D1, D2, D3, D4, D9, D10, D8 |
| Hero with photo, handwritten + serif type, cursor, palette, work grid | `2-rowan.jpg` | R1, R3, R5, R7, R9, R10, R12 |
| Rounded cards, sideways strip, superscript counts, case-study layout | `3-adrian.jpg` | A1, A2, A3, A5 |
| Playful navigation object, calm list layouts | `4-daylight.jpg` | L1, L3, L8 |
| Section order and content types | `5-abdullah.jpg` | B1–B4 |
| **Style source of truth** (after Prompt 1) | your accepted **design-system image** | all of it |
| Your face (for the particle portrait) | **a front-lit photo of you** | — |

Rule: **at most 3–4 attachments per prompt.** More dilutes attention.

---

## 4. The prompt list (10 core, 5 optional)

### Core: these design the whole site
| # | Frame | Size | Attach | What it settles |
|---|---|---|---|---|
| **1** | **Design-system sheet**: type specimens, palette chips, buttons/pills, cards, rail, cursor states, nav, tags, hairlines, glass panel | 3:2 | 1-dao, 2-rowan, 3-adrian | The whole visual language. **Everything else references this.** |
| **2** | **Home: opening/hero**, particle portrait formed, handwritten "Moses", serif line, pill CTA, crosshair marks, header | 3:2 | #1 result, 1-dao, 2-rowan, your photo | First impression |
| **3** | **Home: Selected Work strip**, "Work¹⁴", sideways rounded cards, card in colour under the cursor, rail and counter | 3:2 | #1, 3-adrian, 1-dao | The must-have feature |
| **4** | **Home: lower half**: intro statement, services cards, how I work, experience rows, tools, testimonial, marquee, contact footer with the face returning | 2:3 (maybe 2 images) | #1, 5-abdullah, 2-rowan | The story for recruiters |
| **5** | **Project detail `/work/[slug]`**: title²⁰²⁶, hero media, meta column, chapters, gallery, numbers, next-project card | 2:3 | #1, 3-adrian, 2-rowan | Case-study template |
| **6** | **Work index `/work`**: two halves, list mode (DAO catalogue) and grid mode (Rowan works), with filters | 3:2 | #1, 1-dao, 2-rowan | Archive page |
| **7** | **About `/about`**: big serif title, dotted portrait, long paragraph, 4-column mono grid, timeline, tools | 2:3 | #1, 3-adrian, 2-rowan | Personal page |
| **8** | **Overlays sheet**: menu overlay, service bottom sheet, project quick-view sheet, contact page, 404 (dissolving face) | 3:2 | #1, 1-dao, 2-rowan | Every "click here → you see this" |
| **9** | **Mobile set**: 4 phones side by side: hero, work swipe, project detail, menu | 3:2 | #1, results of #2, #3, #5 | Responsive |
| **10** | **Motion storyboards**: row A, opening (black → points → face → text); row B, card click → grows into the project hero; row C, cursor states | 3:2 | #1, #2, #3 | Animation spec for the build |

### Optional: only if a detail needs closer study
| # | Frame | When |
|---|---|---|
| 11 | Particle-face study: 3 densities and colour treatments of your portrait | If #2's face doesn't look like you or isn't striking enough |
| 12 | Work-card close-up: grey, hover-colour and focused states, with the rail lit | If #3's cards lack detail |
| 13 | Services and pricing sheet close-up | If #4 is too cramped |
| 14 | Home lower half, part 2 | If #4 can't fit all the sections in one image |
| 15 | Light accents test: same hero in 3 accent colours (yellow / pink / cyan) | To pick your project accent colours |

**Expected total: 10 prompts, plus about 2–3 edit follow-ups each, plus 0–5 optional prompts.**

---

## 5. Workflow (each prompt)

1. **New ChatGPT chat for Prompt 1.** Keep **one chat for the whole series** if possible, so the style memory carries over. If the chat gets long, start a new one and attach the design-system image.
2. Attach the listed images **in the listed order** (the prompt refers to them as Image 1, 2, 3…).
3. Paste the prompt and generate.
4. **Check it** against the list in §6. Fix with short edit follow-ups: *"Keep everything identical. Only change: the card corners to 24px radius."* One change per follow-up works best.
5. Save the accepted image to `Inspiration/designs/NN-name.png` (e.g. `01-design-system.png`).
6. Send it to me. I adjust the next prompt to what was produced, and we carry the good details forward.

---

## 6. Review checklist (apply to every result)
- [ ] Background near-black, no grey washes; colour only on work, accents and the active state
- [ ] Headings in a tall condensed serif; labels in mono caps; body in a clean grotesk; the "Moses" wordmark handwritten
- [ ] Rounded corners consistent; hairline dividers, no heavy borders or shadows
- [ ] Text spelled correctly; no gibberish paragraphs
- [ ] Nothing copied from the references (no "Rowan", "DAO", "Adrian", their photos or logos)
- [ ] The interaction state the prompt asked for is visible
- [ ] Spacing is generous and editorial, not crowded like a dashboard
- [ ] Matches the accepted design-system sheet

---

## 7. Content I need from you (before or during)
| Needed for | Item |
|---|---|
| #2, #7, #9, #10 | A **front-lit, high-contrast photo of your face** (plain background is best) |
| #3, #5, #6 | **4–6 real project names**, one line each, year, type (web/mobile/design), plus screenshots if you have them |
| #4 | Your **services** (3–4), and pricing or "on request" |
| #4, #7 | Roles/companies/years, education, top tools |
| All | Your **tagline** (one line) and the hero sentence |

Without these I'll use clearly-marked placeholders ("Project One", "Studio Name") so the design is still usable.

---

## 8. After the designs
The accepted images in `Inspiration/designs/` become the visual spec. `PORTFOLIO_PLAN.md` stays the structural spec. The build starts from both, design-system sheet first.
