# Plays: turning saved reels into opportunities

> Built 2026-12-14: 35 plays, 3 campaigns, 87 reels, 30 tools with moves, the combination engine (88 candidates), Library + /toolkit pages. Not built yet: the research batch (§2.2: moves are still 'as the reel says'), `/library/roles` as its own page (the role matrix lives on the discover page), gap tools as Inbox items (listed on the discover page instead).
> Sources analysed: `~/Desktop/Instagram/transcripts/` (88 files), `~/Desktop/Instagram/ADVICE_PLAYBOOK.md`, and the Library database (Toolkit_MD cards, tasks, kits).

---

## 0. In one paragraph

Your reels show people **combining tools in stages to get a result**: Claude + Higgsfield + a Vox skill gives an explainer video, PostHog + a decision model + Resend gives personalised follow-ups, Strix + Sapper + a 14-attack checklist gives a hardened app. The Library already holds almost every tool those reels name (93 cards are sourced from Instagram reels), but it stores them **by what they are** (shelves) and **by job category** (16 tasks). Neither captures *"this combination, in these stages, gets this outcome"*. That missing unit is a **Play**. This plan adds Plays to the Library, links them to the reels that prove them and the tools they use, finds **new** plays from tools you saved but never combined, and lets you switch any play public so visitors see what you can do, not only what you've built.

---

## 1. What is in the Instagram folder

| Item | What it is |
|---|---|
| `transcripts/*.md` | 88 files: **78 Instagram reels** (`D…md`, each with Source URL, creator, plain text, timestamps), **9 pasted transcripts** (`pasted-*.md`, with an `## Analysis` section already written), **1 test file** (`watchvjNQXAC9IVRw.md`, "Me at the zoo", not a reel). One reel (`DgmIDUPJPFS`) had no speech and was rebuilt from a screenshot. |
| `ALL_TRANSCRIPTS.md` | All of the above in one file. |
| `ADVICE_PLAYBOOK.md` | Your existing write-up of the **advice** in the reels (22 sections, ✅/⚠/⛔ verdicts). It deliberately leaves tools out; tools went to Toolkit_MD. |
| `transcriber.py`, `links.txt`, `batch.log`, `failed.txt` | The pipeline that made the transcripts (Whisper over downloaded reels). 1 link failed: `DfC6vxRxG3M`. |

### 1.1 What the reels are about (by theme)

| Theme | Reels | Kind of content |
|---|---|---|
| **Ship & secure apps** | DaSpPVGsu-o, Dc_n_JQR3LQ, DdzyjjWP5Ww, DgbaF8PODCJ, DgEnfQmuViz, DgmI0MnufuV, DgqvpD9h90U, DbEAGjyB5e_ | Domain/email/sitemap setup, polling vs realtime, no-fallback prompts, website → app stores, client-side keys, 14 attacks, Strix, Sapper |
| **Get found (SEO, AI search)** | Dgcvs7csT5L, DeuVHlIAqBu, pasted-llms-txt | GA4, Business Profile, image names, reviews as text, Search Console keyword lift, llms.txt |
| **Money from apps** | DcVXKcgOwLh, DdmSti7R_lJ | SideProjectors, TrustMRR, Setapp-style bundles |
| **Design craft & anti-slop** | DfNBVUroUTO, Dga142NRdRL, DgY9vM0TThg, Dgc2pEQAIr2, DgcWRzLzk7E, DgfrklsB6v2, Dgk67ChKghn, DgsdT4dtrJt, DfvyO7TAkYB, Dgjle9zCVLE, DgnR9Y6Rk8B, DgaprhGxfsr, DgnR4v4IO-t, Dgk7sDFtwG3 | UI libraries, design skills, 20 un-slop rules, AI design tells, design archives, motion stack, interactive effect catalogue, UI vocabulary |
| **AI video & explainers** | Dgj4benBOgW, DgjxikLvLWK, DgkOi52IGVe, DgnT-7MTteB, DgswaiZB3As, pasted-video-editing-effects | Vox-style video via Higgsfield, Make the Film, AI sitcom on Seedance, 3D/2D explainer skills, editing-effect vocabulary |
| **3D with agents** | Dgc9KO2xCIL, pasted-13-github-3d, pasted-sculptr, Df6vH-gyzxX, pasted-six-claude-code-skills | Blender MCP pipeline (rig, mocap, physics, export), Blender-free 3D (Sculptr/Forma, Hollya, Bone Dry, Jolteon), geometry-nodes logo crumble, Cutaway/Blueprint |
| **Ads & content engine** | DezcAMJsi2x, Dcmo7iHqNM5, DgwqHIrt20z, Db-zJhiuXP3, DgaYwuRtJ0J, DfKsItXOmwT, DgmDqqyhOmW | Arcads UGC factory, five ad formats, posting ladder, illusion of novelty, two-column differentiation, Postiz, Apify |
| **Growth & sales psychology** | Dd_7b41RsOx, DgnAPfgt0eq, DgnesEuvrN8, DcgXFe1EiD0, Dge00t2shcL, DgiUJ-cNHkv, Dgk-ZMPCxdU, De5plG0x6df, DfSPrkdxygK, pasted-jolt, pasted-strategic-narrative, pasted-trial-closes | Visitor archetypes (PostHog + Jev/Kev), packaging partnerships, piggyback, synthetic customers, routine timing, labour illusion, Candy Crush / TikTok teardowns, JOLT, strategic narrative, trial closes |
| **Agents & automation** | DgdOr_uMw6t, DgmDqqyhOmW, DgnIiJAqEyR, Dgd1_8aOP1P, DcXo-odRnkZ, DfKsItXOmwT | Nod (open agent), Apify + Composio, Everything Claude Code, Colibri (big models on 8 GB), Bedrock credits, browser-use, PPT Master, OpenProject, Voice Studio |
| **Hardware / maker** | Dgkz91oRF0L, Ddo4cEcJ50r | M-Film camera firmware, AI PCB placement |
| **Career & side income** | DgalsZOt9fZ, DgEUHXUBGEO, DgbVmHSOjyT, DeUJLKvjoUl, DgvWSG_Sr5x + pasted-walmart | Remote employers + Ace auto-apply, no-interview gigs, first freelance client, Arctic nomad grant, Walmart WFS wholesale |
| **Mindset, psychology, laws, films** | DcTxZ5LvNHA, DfzoA0vCbCL, De0Lfs9xckf, Df0X9jotRrr, DfArcxWyOqA, DfjF_VmRJzj, Dd1Vu5euX4q, DfzZ85LR5OX, DdrDrufK77e, DdfC9HHiEUm, DgliKEPPOB9, Dfsp4y0gEXH, Dfx8ia_BOkN, DgmIDUPJPFS | Already covered by ADVICE_PLAYBOOK; not plays |
| **Not doing (⛔)** | DgsglKANhk_ (competitor spying), DfXQ2qXRLVJ (satellite + roof-damage leads), DfDIavltRX2 (angry-crowd grift), DgmsBlkPO5s (ScanTrader "trade from a screenshot"), DzfzZ85LR5OX power moves | Kept as warnings only (see §6) |

### 1.2 Coverage against your Library

Nearly every named tool already has a card: resend, posthog, supabase, convex, capacitor, apache-cordova, setapp, sideprojectors, trustmrr, arcads (+ arcads-claude-code repo), postiz, browser-use, ppt-master, openproject, voicestudio, vengeanceui, animate-ui, react-bits, skiper-ui, magic-ui, aceternity-ui, boardui, bencho, forgeui, uilora, hallmark, 21st-dev, hairline, unslop / unslop-anything, higgsfield-ai / higgsfield-cli, make-the-film, mixamo-llm-mocap, gamerig, blenrig, freemocap, rokoko-studio-live-for-blender, blender-jiggle-physics, gltf-blender-io, sculta (Sculptr), bonedry, hullyeah (Hollya), jolteon, freecad-mcp, teardown, tinycharts, anima, cutaway, blueprint, oil-slide, drawio-design, colibri, apify, composio, nod-n8n, strix, sapper-v2, gestalt-ai-design-model, gather-by-dao, seedance-2-5-bytedance, kev, jev-typesafe, google-search-console, google-analytics-ga4, llms-txt, elevenlabs, prolific, welocalize, transcribeme, noise-getnoise-com, amazon-bedrock, fonts-in-use, letterform-archive, emuseum-museum-fur-gestaltung-zurich, are-na, gsap, lenis, three-js, react-three-fiber, ogl, theatre-js, rive, lottiefiles, spline, pixijs, p5-js, babylon-js, anime-js, remotion, heygen-hyperframes, m-film, arctic-digital-nomads-grant, walmart-marketplace-…, scantrader-warning-entry, crt-sh.

**Gaps (named in reels, no card found):** Effect UI (agent-UI components), Everything Claude Code (181 skills/47 agents), Lens.app (store submissions), Ace (auto-apply), Rev.com, NextDeal, Nick Saraev's Vox skill, Extract Taste, Blend Relay, Effect Seeker, Meta's design system "Asterix" (probably StyleX), shadcn/ui. **Security scanners you'll want but never saved:** Semgrep, Gitleaks/TruffleHog, Trivy, OWASP ZAP, Nuclei. These become Inbox entries (owner adds cards), not invented cards.

---

## 2. The idea: a **Play**

A Play is a recipe for an outcome:

```
Outcome    "Turn one sentence into a 60-second explainer video"
For        creative · founder
Stages     Research → Script → Shots → Animate → Sound → Finish
Tools      each stage lists 1–3 Library items (one marked primary, the rest alternatives)
Evidence   the reels that show it working (links to reel notes)
Proof      what you'd show publicly when you've run it (a /work project, a video, a repo)
Check      ✅ / ⚠ / ⛔ reality check: cost, risk, licence, ethics
Effort     hours to first result
Origin     "from reels" or "discovered" (combined by us from tools no reel connected)
```

How it differs from what exists:
- **Task** (existing, 16): a *category of job*, stages filled automatically by shelf rules ("Make a launch video" lists everything that could help). Broad, for finding tools.
- **Play** (new): a *specific, opinionated combination* with an outcome and proof. Narrow, for doing the thing. A play can sit inside a task ("Plays for this task").
- **Kit** (built today): code you reuse. A play can name a kit or component as a stage tool.

### 2.1 Three layers of "how to use"

Having a tool isn't enough; you need the sequence. So knowledge sits at three levels, smallest first:

| Layer | Unit | Lives on | Example |
|---|---|---|---|
| **Move** | how to use **one tool** for one result: 3–8 steps, settings, pitfalls, a prompt if any | the tool card (new "How to use it" section) | *Google Search Console → keyword lift:* Performance → Pages → pick page → Average position on → sort by impressions → copy low-click queries → paste with page copy into Claude → "place these naturally" |
| **Play** | **several tools** in stages for one outcome (§3, §4) | its own page | A2 "Make an AI-built app production-safe" |
| **Campaign** | **several plays** chained into a bigger result | its own page | "Launch a product": A1 → B1 → A2 → D1 → C1 → D3 |

```mermaid
flowchart LR
  R[Reel / article / repo README] -->|extract| M[Move<br/>one tool, steps]
  M -->|stage of| P[Play<br/>tools in stages → outcome]
  P -->|chained in| C[Campaign<br/>plays → bigger result]
  T[(Tool card)] --- M
  P -->|proof| W[/work case study/]
  P -->|public switch| K[/toolkit/]
```

**Moves come from three sources**, each one cited:
1. **Reels**: the steps in the transcripts that describe a process (A1, D1, C2, C7 and the 3D pipeline reels give near-complete sequences).
2. **Weak reels made strong**: many reels are hype with half a process ("comment X and I'll send it"). For those, the move is completed by research (official docs, the repo README, release notes) and marked `strengthened`, with the reel kept as the *lead* and the docs as the *source*.
3. **Research beyond the reels** (§2.2): how practitioners actually use the tool.

Each Move records: `tool, goal, steps[], prompt?, settings?, pitfalls[], time, sources[] (reel ids / URLs), confidence (stated | strengthened | researched | tested)`. When you run a move yourself, it becomes **tested**, the highest level.

### 2.2 Research method (done during the build, cited, never invented)

For every tool that appears in a play stage (~120 tools) and every gap:
1. **Primary docs first:** official docs, README, changelog. They confirm the tool exists, what it does today and its current pricing (reels go stale fast; several name wrong products, e.g. "Zoho" for Zuora).
2. **Practitioner use:** GitHub issues/discussions, the repo's examples folder, and, for skills, the `SKILL.md` itself. This gives the real sequences people use and the pitfalls.
3. **Verdict:** each claim from a reel gets `confirmed`, `overstated` or `unverified`, like the ✅/⚠/⛔ in ADVICE_PLAYBOOK.
4. **Output:** Moves, play stages and reality checks, each with sources. Anything not confirmed stays `unverified` and is shown that way.

Research runs as a batch (one research agent per domain A–F, results reviewed before they enter the Library). It's the most expensive step, so it runs on the ~120 play tools first, and on the rest of the 629 cards only when you ask.

### 2.3 The combination engine (how "endless" becomes searchable)

Hand-written plays won't cover every combination, so the Library generates candidates from **roles**:

1. **Every tool gets 1–3 roles**, verbs from a fixed list: `research · plan · design · generate · edit · build · animate · render · voice · ship · host · secure · measure · distribute · sell · automate · learn`. Most are inferred at sync time from shelf + tags (e.g. "Video generation" → generate; "Security testing" → secure), and you correct the few wrong ones.
2. **Every outcome is a chain of roles.** A play template is a role chain plus a medium: `research → generate → edit → voice → render → distribute` + *video* = an explainer video.
3. **Candidates = role chain × tools that fill each role**, filtered by compatibility (same medium; an MCP/skill can drive another tool; output format of one stage fits the input of the next, e.g. `.glb` from Sculptr → three.js).
4. **Scored** by: tools you marked *using* (+), tools with a reel showing them working (+), free/open-source (+), number of gaps (−), number of stages (−).
5. **Shown on `/library/plays/discover`** as "possible plays". **Promote** turns one into a real play (written to `plays.ts` for review); **dismiss** hides it.

```mermaid
flowchart TB
  S[Shelf + tags] -->|infer| RO[Roles per tool]
  O[Outcome templates<br/>role chains + medium] --> G{Generate}
  RO --> G
  G --> F[Filter: medium, formats, drivability]
  F --> SC[Score: using, reel-proven, free, gaps, length]
  SC --> D[/library/plays/discover/]
  D -->|promote| PL[plays.ts → Play]
  D -->|dismiss| X[hidden]
```

Example output: chain `design → build → animate → ship` + *web* gives "Hallmark → Template1 kit → GSAP + Lenis → Vercel" (a B2 variant nobody filmed). Chain `secure → measure → sell` gives N2 (due diligence). This is how the discovered plays in §4 were found by hand. The engine finds the rest.

---

## 3. The plays

Each stage names Library slugs (✗ = missing card, from the gaps list). "Proof" is what makes it portfolio-worthy.

### A. Build & ship

**A1. Launch a product domain properly** ✅ · from DaSpPVGsu-o · effort 1 h
Domain → `app.` CNAME to the host (vercel) → mail subdomains for app and marketing on **resend** with SPF/DKIM/DMARC → `sitemap.xml` → **google-search-console** index request.
Proof: your portfolio itself (it has the sitemap; add the mail subdomains when Resend goes live). Check: none.

**A2. Make an AI-built app production-safe** ✅ · DgbaF8PODCJ, Dc_n_JQR3LQ, DgEnfQmuViz, DgmI0MnufuV, DgqvpD9h90U · effort ½ day
Keys server-side + per-user rate limits → realtime instead of polling (**supabase** / **convex**) → "replace, don't add fallbacks" prompt → 14-attack checklist → **strix** on every PR → **sapper-v2** swarm before launch → fix list.
Proof: a before/after security report on one of your own projects. Check: run only on apps you own or are authorised to test.

**A3. Put a website in the app stores** ⚠ · DdzyjjWP5Ww · effort 2–4 days
**capacitor** (or **apache-cordova**) wraps the site → store purchases via Lens.app ✗ → sync entitlements to **stripe** users.
Check: Apple's 30% and review rules; "minimal effort" is optimistic.

**A4. Earn from an app you already built** ✅ · DdmSti7R_lJ, DcVXKcgOwLh · effort 2 h
Polish + payments (**stripe**) → apply to **setapp** (bundle revenue share) → list on **sideprojectors** (hackathon/side) or **trustmrr** (verified revenue) to sell.
Proof: a listing page. Check: bundle acceptance is selective.

### B. Design

**B1. Un-slop an AI-built site** ✅ · DgcWRzLzk7E, DgfrklsB6v2, Dgc2pEQAIr2, Dgk67ChKghn, pasted-six · effort 1 day
Taste input (**fonts-in-use**, **letterform-archive**, **emuseum-…-zurich**, **are-na**; "write the rules behind these 10 images") → system (**hallmark**) → components (**21st-dev**) → motion rules (**hairline**) → audit (**unslop-anything**) against the 20 rules + the AI-tells list.
Proof: before/after screenshots. ⚠ Note: the AI-tells list (DgfrklsB6v2) flags Instrument Serif, mono eyebrows, section numbering, bordered containers and all-caps subtitles, which are all in your own portfolio. Decide deliberately which you keep as a signature.

**B2. Award-style interactive landing page** ✅ · DgaprhGxfsr, DgnR4v4IO-t, DgsdT4dtrJt, DfvyO7TAkYB, Dgk7sDFtwG3 · effort 3–5 days
Direction (show Claude a site you love) → scroll and smooth (**gsap**, **lenis**) → 3D/particles (**three-js** / **react-three-fiber** / **ogl**) → one signature effect from the catalogue (exploded view, particle disintegration, liquid cursor reveal) → ready-made pieces (**react-bits**, **animate-ui**, **skiper-ui**).
Proof: your portfolio's particle portrait already is one; document it as a case study.

**B3. Interfaces for AI agents** ✅ · DgY9vM0TThg, Dgk-ZMPCxdU · effort 2 days
Autonomy dial, approvals, rewind, multi-agent view (Effect UI ✗) → show the work (labour illusion: visible steps beat instant answers) → build into a kit (Template2: "agent console" components on Template1's primitives).
Proof: a reusable kit in `/library/kits`, switchable public.

### C. Video, motion & 3D

**C1. Explainer video with no editing app** ✅ · Dgj4benBOgW, DgjxikLvLWK, DgkOi52IGVe, pasted-video-editing-effects · effort 2–4 h per video
Research + script (Claude) → shots and cut-outs (**higgsfield-ai** + Vox skill ✗) → or code-rendered film (**make-the-film**, needs a strong NVIDIA GPU) → effects vocabulary (11 named effects) → assemble (**heygen-hyperframes** / **remotion**) → voice (**elevenlabs** / **voicestudio**).
Proof: a 60-second film per /work case study.

**C2. Consistent-character AI series** ⚠ · DgnT-7MTteB · effort 1 day setup, 1 h/episode
Character sheets (front/back/face) → location bank → fixed master prompt → per-episode story on **seedance-2-5-bytedance** via **higgsfield-ai** → redo single broken shots.
Check: costs per generation; promotional cash-back offers expire.

**C3. UGC ad factory** ⚠ · DezcAMJsi2x, Dcmo7iHqNM5, Db-zJhiuXP3, DgwqHIrt20z · effort ½ day
Script with the illusion-of-novelty frame (reveal → contrast → urgency → proof) → five formats (zero-star review, story reply, notes-app breakup, 5 reasons table, meme) → **arcads** via **arcads-claude-code** → schedule and test hooks (**postiz**, trial reels).
Check: AI actors must be disclosed where platforms require it; claims in ads still need to be true.

**C4. Agent-driven 3D character pipeline** ✅ · Dgc9KO2xCIL · effort 2–3 days
Blender MCP (you have one connected) → mocap from video (**mixamo-llm-mocap**, **freemocap**, **rokoko-studio-live-for-blender**) → rigging (**gamerig**, **blenrig**) → secondary motion (**blender-jiggle-physics**) → export (**gltf-blender-io**, VRM, Godot, three.js).
Proof: a rigged character running in a three.js page.

**C5. 3D without Blender** ⚠ · pasted-13, pasted-sculptr · effort 1 day
Model (**sculta**/Forma) → clean + collision (**hullyeah**/Hollya) → rig (**bonedry**) → render in terminal (**jolteon**) → or drive CAD (**freecad-mcp**).
Check: star counts and benchmarks come from the reels only; verify repos before relying on them.

**C6. Explain a product in 3D** ✅ · DgswaiZB3As, pasted-six · effort 1 day
**teardown** / **cutaway** (exploded device) or **blueprint** (sketch → 3D) → **tinycharts** / **anima** for 2D science-style → embed on a landing page (B2) or export to video (C1).

**C7. Logo crumble motion graphic** ✅ · Df6vH-gyzxX · effort 2 h
Blender geometry nodes: sweep mask → noise edge → separate geometry → points → instance particles → wind vector → join. Pure Blender; good intro to procedural motion.

### D. Get found & grow

**D1. Get found locally and by AI assistants** ✅⚠ · Dgcvs7csT5L, DeuVHlIAqBu, pasted-llms-txt · effort ½ day
**google-analytics-ga4** → Google Business Profile → keyword file names and alt text → reviews as page text → **google-search-console** keyword lift with Claude → **llms-txt** → ask assistants "best X in Kigali" before and after.
Check: llms.txt is unproven; the rest is standard SEO.

**D2. Personalised follow-up from visitor behaviour** ⚠ · Dd_7b41RsOx, DgnAPfgt0eq · effort 2–3 days
**posthog** on the site → 2 weeks of data → archetypes → decision model (**jev-typesafe**, or free **kev** on Hugging Face) labels each visitor → **resend** email only to people who **opted in**, skip existing CRM contacts.
Check: de-anonymising visitors with "identification tools" is a privacy/legal risk (GDPR-style laws); keep to opted-in users.

**D3. Content engine** ✅ · DgmDqqyhOmW, DgwqHIrt20z, DgaYwuRtJ0J, Db-zJhiuXP3 · effort ongoing
Find proven topics (**apify** scrapers for reels/comments) → two-column differentiation → five hooks per idea → film → **postiz** schedule → trial-reel tests.

**D4. Borrow someone else's distribution** ✅ · DgnesEuvrN8, DcgXFe1EiD0 · effort research
What do customers buy right before they need you → partner with that seller (packaging card, confirmation email, onboarding) → or list where demand already is (the Airbnb/Craigslist pattern).

**D5. Test an idea on synthetic customers** ✅⚠ · Dge00t2shcL · effort 1 h
Customer profiles with age/income → ask "would you buy?" first, then score → compare across segments. Check: a filter before real interviews, never a replacement.

**D6. Sell with frameworks** ✅ · pasted-jolt, pasted-strategic-narrative, pasted-trial-closes, Dgk-ZMPCxdU
Strategic narrative (the shift) → trial closes (small yeses) → JOLT (remove fear of a wrong choice) → labour illusion on the product. Applies to your /contact page and case studies.

### E. Agents & automation

**E1. Your own agent stack** ✅ · DgdOr_uMw6t, DgmDqqyhOmW, DgnIiJAqEyR, Dgd1_8aOP1P · effort 1 day
Brain (cloud model, or local with **colibri**) → body (**nod-n8n** or **n8n**) → hands (**composio** apps, **apify** scrapers, **browser-use**) → skills (Everything Claude Code ✗, read before installing) → outputs (**ppt-master** decks, **openproject** tasks).
Check: agents act with your permissions; start read-only.

**E2. Fast classification and triage** ✅ · DgnAPfgt0eq · effort 2 h
**kev** decides (team? urgent? mood?) with a confidence score → confident answers auto-routed, unsure ones to a person → via **n8n**. Works for support, reviews, spam, your Library inbox.

**E3. Free model credits** ⚠ · DcXo-odRnkZ
**amazon-bedrock** playground and API keys. Check: the "free Opus for six months" claim is unverified; read the AWS credit terms and set a billing alarm.

### F. Career & income

**F1. Remote job pipeline** ⚠ · DgalsZOt9fZ · Ace auto-apply ✗ → target list (ElevenLabs, Zapier, Sourcegraph, Grafana Labs, Railway) → your Library job tracker (46 rows) as the record.
Check: auto-applied, generic applications convert badly; tailor the top 5 by hand.

**F2. First freelance client today** ✅ · DgbVmHSOjyT · one-line offer (expensive problem × specific niche) → send to everyone you know → quote 7 days, deliver in 5.

**F3. No-interview side gigs** ⚠ · DgEUHXUBGEO · **noise-getnoise-com**, **prolific**, **transcribeme**, Rev ✗, **welocalize**. Check: low pay; fine as a bridge.

**F4. Walmart WFS wholesale** ⚠ · DgvWSG_Sr5x + pasted-walmart · **walmart-marketplace-…**, NextDeal ✗. Check: fees, brand gating, vetting (the pasted analysis already lists them).

**F5. Arctic digital-nomad grant** · DeUJLKvjoUl · **arctic-digital-nomads-grant**. Dated: closed 15 October; keep as a "watch next year" reminder.

---

## 4. Discovered plays (combinations no reel made)

Found by crossing shelves that the reels never connected, using tools already in your Library.

| # | Play | Combination | Why it's an opportunity |
|---|---|---|---|
| **N1** | **Security review as a service for vibe-coded apps** | A2's stack (strix, sapper-v2, 14 attacks) + **crt-sh** recon on the client's own domains + report as a deck (**ppt-master**) or diagram (**drawio-design**) | The reels show many apps leaking keys; the same reels show founders selling apps (A4). Sellers and buyers need a security check. Authorised engagements only. |
| **N2** | **Pre-acquisition due diligence for micro-SaaS** | **trustmrr** / **sideprojectors** listings → N1 security pass → **posthog** usage check → **lighthouse** performance | Your "earn-on-the-side / buy a micro-SaaS" task has a Buy stage but no diligence step. |
| **N3** | **A film for every case study** | Playwright screenshots of `/work/*` → C1 (make-the-film / hyperframes) → the `brag` skill you have installed | Turns your 6 projects into shareable reels without filming. |
| **N4** | **Local-business AI visibility package (Kigali)** | D1 + F2 + E2 (kev sorts the business's reviews/messages) | One productised offer you can sell repeatedly in your own city. |
| **N5** | **3D product pages for online sellers** | C5/C6 model + exploded view (B2) + three.js page | Pairs the 3D reels with the e-commerce reels (Walmart/Shopify sellers need better product pages). |
| **N6** | **Agent-console kit** | B3 + Template1 primitives (non-Dub parts) | Becomes Template2 in `/library/kits`; public-switchable. Licence: Template1 is AGPL, so a kit built on it stays AGPL. |
| **N7** | **Reel-to-Library ingest loop** | `transcriber.py` + **openai-whisper** + **apify** Instagram scraper → **kev** or **colibri** classifies each new reel → Library Inbox with suggested cards and plays | Closes the loop: every reel you save becomes cards, evidence and play suggestions automatically. |
| **N8** | **Taste dataset → design skill** | B1 archives → "write the rules" → a private design skill used by your kits and portfolio | Your own taste, reusable by agents across projects. |
| **N9** | **Authorised security learning track** | existing `security-test` task + N1 tools + gaps (Semgrep, Gitleaks, Trivy, ZAP, Nuclei) + CTF practice | The cybersecurity angle you asked for, done legally. |
| **N10** | **Maker track** | **m-film** + Hardware electronics shelf + AI PCB placement (Ddo4cEcJ50r) | Small hardware projects that make strong, unusual case studies. |

**The discovery engine (built, not hand-written):** after each sync the Library reports
1. **Unplayed tools:** tools in no play, grouped by shelf. Browsing them is how new plays get found.
2. **Shelf pairs:** two shelves that never share a play, but whose tools share tags or industries (e.g. "Security testing" × "Startup acquisitions" → N2).
3. **Stage alternatives:** for each play stage, other tools on the same shelf as the primary tool, shown as "swap in".
4. **Gaps:** play stages pointing at missing cards (✗), listed in Needs attention.

---

## 5. How it fits the portfolio

### 5.1 Data (mirrors how tasks and kits work)
- Plays are authored in **`src/content/library/plays.ts`** (typed, versioned, reviewed like `tasks.ts`). Each play: `slug, title, outcome, personas[], domain, stages[{ name, does, tools[], alt[] }], sources[] (reel ids), proof, check ('ok'|'warn'|'no'), checkNote, effort, origin ('reels'|'discovered')`.
- Migration `0004_plays.sql`: `item_kind` += `'play'`, `'reel'`.
- **Sync** (`scripts/library/plays.ts`): each play becomes an item of kind `play` (group = its domain); links `play → tool` (relation `step`, with stage name in a new nullable `links.stage` column) and `play → reel` (`evidence`). Unknown slugs → `play_gaps` in the sync report.
- **Reels** (`scripts/library/reels.ts`, `INSTAGRAM_DIR`, default `~/Desktop/Instagram`): every transcript becomes a `reel` item (creator, URL, text, the pasted Analysis when present). It's linked to the tool cards whose `source` URL is that reel (93 already carry one). Reels covered by the ⛔ list get `locked` (never public). The test file is skipped.
- **Owner-only plays:** F-section plays default to `owner_only` (personal money/career); ⛔ material never becomes a play.
- **Moves** live in `src/content/library/moves.ts` (keyed by tool slug, so a card can have several) and sync into the tool item's `sections.moves`. Tool cards keep their Toolkit_MD text; moves are added on top, never written back to Tools.
- **Campaigns** live in `src/content/library/campaigns.ts` (`slug, title, outcome, plays[]`), synced as kind `campaign`, with links `campaign → play` (relation `step`).
- **Roles** live in `src/content/library/roles.ts`: a shelf → roles map plus per-slug overrides; stored on items as `meta.roles`. Outcome templates (role chains + medium) live in the same file.
- **Research results** are stored with the move or play they back up: `sources[]` = `{ url | reel, claim, verdict, checked_on }`. Nothing uncited is shown as confirmed.
- **Discover state:** a small table `play_candidates (key, chain, slugs[], score, status: new|promoted|dismissed)`, so dismissed ideas stay dismissed across syncs.

### 5.2 Inside the Library
| Where | What |
|---|---|
| `/library/plays` | All plays, filtered by domain, persona, origin (reels / discovered), check (✅/⚠). Card shows outcome, stage count, tools, effort. |
| `/library/t/<play>` | **Play page**: outcome hero, the stage pipeline (each stage a row of tool cards, primary first, alternatives greyed), evidence reels, reality check, proof, gaps. Owner: visibility switch. |
| `/library/t/<tool>` | New **How to use it** section (its moves: numbered steps, prompt with copy, pitfalls, confidence badge, sources) and a **Used in plays** box. |
| `/library/t/<reel>` | Reel note: text, creator, link, tools it introduced, plays it supports. |
| `/library/do/<task>` | "Plays for this task" rail. |
| `/library/plays/discover` | The combination engine (§2.3): candidates by outcome, unplayed tools, shelf pairs, alternatives, gaps. Promote / dismiss. |
| `/library/campaigns`, `/library/t/<campaign>` | Campaigns as a chain of play cards. |
| `/library/roles` | Role map: every role as a column of tools. Spot thin roles (few tools) and crowded ones. |
| Home, ⌘K | Plays row; plays and reels are searchable. |

### 5.2.1 Visuals (built into the pages, no new dependency)

| Visual | Where | How |
|---|---|---|
| **Stage pipeline** | play page, public play page | A horizontal track of stages (mono labels, numbered), each stage a stack of tool thumbs, with arrows between stages; vertical on mobile. Plain CSS grid + SVG arrows, accent = play domain. |
| **Move steps** | tool page | A numbered timeline with time per step; prompts in the existing `PromptBlock` (fill-in tokens + copy). |
| **Campaign map** | campaign page | Plays as nodes in order, with shared tools highlighted when they recur across plays. |
| **Role matrix** | `/library/roles`, discover | Roles × shelves grid, each cell a count you can click. A heat tint shows where you're rich or thin in tools. |
| **Evidence strip** | play page | Reel creators + verdict badges (confirmed / overstated / unverified) per claim. |
| **Architecture diagrams** | this plan + `/kit` | The Mermaid diagrams in §2.1, §2.3 and below, kept in the repo docs. |

```mermaid
flowchart LR
  subgraph Sources
    IG[Instagram transcripts]:::src
    TK[Toolkit_MD cards]:::src
    TP[Templates / kits]:::src
    WEB[Docs & repos<br/>research]:::src
  end
  IG --> SY[library:sync]
  TK --> SY
  TP --> SY
  WEB --> RS[research batch] --> CT[moves.ts / plays.ts<br/>campaigns.ts / roles.ts]
  CT --> SY
  SY --> DB[(Postgres items + links)]
  DB --> LIB[/library: plays, moves,<br/>campaigns, discover/]
  DB -->|public + unlocked only| TOOL[/toolkit/]
  classDef src fill:#1c1c1f,stroke:#8a8a8f,color:#edeae4
```

### 5.3 Outside (public)
- `play` joins the public kinds. `/toolkit` gets a **"Plays"** shelf; `/toolkit/<play>` shows the outcome, stages and **only the public tools** in each stage (private tools are shown as "+1 private tool", never named), plus the proof link (e.g. a `/work` project).
- Reels stay private (other people's content; link-outs only inside the Library).
- This is the "what I can do for you" layer: a recruiter or client sees concrete, staged capabilities ("I can make your app production-safe: here's the play and the project where I ran it").

---

## 6. Deliberately excluded (⛔)

| Reel | Why it is not a play |
|---|---|
| DgsglKANhk_: sequential-ID scraping via fake accounts, WhatsApp presence pinging | Fake accounts and covert tracking breach terms and, for presence pinging, privacy law. (Certificate-transparency monitoring of *your own* domains is fine and is in N1.) |
| DfXQ2qXRLVJ: roof-damage leads "your insurance is about to drop you" | Targeting individuals with fear-based claims from imagery. Parking-lot counting as research is legal but not a play for you. |
| DfDIavltRX2: find an angry crowd, white-label, fake solidarity | Deceptive positioning. |
| DgmsBlkPO5s: trade from a chart screenshot | Gambling dressed as analysis (already a `scantrader-warning-entry` card). |
| Dd1Vu5euX4q, DfzZ85LR5OX: manipulation and power moves | Understand them to defend against them; not plays. |

---

## 7. Build order (when you say go)

1. **Unblock:** Tools and Template folders located (§8).
2. Migration 0004: `play`, `reel`, `campaign` kinds; `links.stage`; `play_candidates`.
3. `reels.ts` reader + tests; sync reels; link them to the 93 reel-sourced cards.
4. **Research batch** (§2.2) on the play tools and the gaps → reviewed notes with sources.
5. Content: `moves.ts` (moves for every play tool), `plays.ts` (the 27 plays in §3–§4, strengthened by research), `campaigns.ts` (a starter set: Launch a product, Ship a client site, Make a content week), `roles.ts`.
6. Sync for moves, plays, campaigns, roles + gap report; tests for role inference and candidate generation.
7. Combination engine: candidate generation, scoring, discover page, promote/dismiss.
8. Library UI: plays, play page with stage pipeline, How to use it + Used in plays on tools, reel page, campaigns, role matrix, task rail.
9. Public: plays on `/toolkit`, private tools masked, proof links to `/work`.
10. Gap tools (✗) as Inbox items for you to turn into cards (I won't invent cards).
11. Verify: every slug resolves or is a reported gap; locked reels and owner-only plays never public; every confirmed claim has a source; build + tests pass.

## 8. Before building: two blockers

- ~~Tools and Template folders gone~~ Fixed: the sync now skips any source folder that's absent and keeps its items; links and task places are rebuilt from the database.
- `.env.local` points `DATABASE_URL` at port 5433 (another Postgres); the Library database is on 5435. Fix: `sed -i 's#@localhost:5433/library#@localhost:5435/library#' .env.local`.
