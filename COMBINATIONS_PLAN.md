# Combinations: every result your tools can produce together

> **Built 2026-12-14.** 67 outcomes · 58 result types · 937 items profiled (63 hand-set, 608 read from their card by the research workflow, 266 defined by kind) · 1,867 routes · ~12.3M tool combinations · 67 plays (32 new signature plays), every reel play with an upgrade note · 135 tools with how-tos. C1–C3, C5, C6 at zero. Open: no profile or how-to was checked against live docs (agents worked from cards); 36 steps have only one tool. Engine: scripts/library/combine.ts; profiles: src/content/library/researched.ts.
>
> Originally: plan only. Written 2026-12-14. Builds on PLAYS_PLAN.md (plays, moves, reels, discover engine: built).
> Goal: for the 623 tools and repos (plus prompts, skills, kits and components) in the Library, map **every combination that produces a result**, not what each tool is.

---

## 0. What "100%" can mean (and what it can't)

Listing every combination literally is impossible and useless: 623 tools give ~40 million three-tool sets and ~6 billion four-tool sets, and almost all of them produce nothing. So "100%" is defined by **coverage targets that can be checked**, not by a count of combinations:

| # | Coverage target | Checked by |
|---|---|---|
| C1 | **Every tool sits in at least one working combination** (no orphan tools) | query: tools with 0 play slots = 0 |
| C2 | **Every outcome the tools can reach is named** (an outcome catalogue covering all artifact types the tools produce) | every output type in the artifact graph is the end of ≥1 outcome |
| C3 | **Every valid path to each outcome is enumerated** (all chains of artifact types from a starting input to the outcome) | engine reports 0 unexplored paths per outcome |
| C4 | **Every tool that can fill a step is listed in that step** (so every combination is *implied*: a play with slots of 4 × 3 × 5 tools *contains* 60 combinations, each one countable and openable) | per slot: all tools whose capability profile matches |
| C5 | **Every reel with a process is a play, strengthened** past the reel | reels tagged *process* with no play = 0; each play has an *upgrade* note |
| C6 | **Every claim is sourced** (docs, repo, reel) or marked unverified | moves and plays with uncited confirmed claims = 0 |

When C1–C6 all read zero gaps, the map is complete for the tools you have. Adding a tool re-opens only its own gaps, which the sync reports.

---

## 1. The core idea: combinations are pipelines over **artifacts**

A combination produces a result because **one tool's output is the next tool's input**. So instead of pairing tools blindly, every tool gets a capability profile and the Library builds a graph:

```mermaid
flowchart LR
  idea[text: idea/brief] -->|LLM / prompt| script[text: script]
  script -->|image gen| img[image]
  img -->|video gen| clip[video clip]
  script -->|TTS| voice[audio: voice]
  clip -->|editor / HyperFrames| cut[video: edit]
  voice --> cut
  cut -->|Postiz| post[published post]
  img -->|Gather / depth| pc[3D point cloud]
  sketch[image: sketch] -->|Blueprint| mesh[3D mesh .glb]
  mesh -->|three.js / R3F| page[web page]
  page -->|Vercel| live[live site]
  live -->|PostHog / GA4| data[analytics data]
  live -->|Strix / Sapper| report[security report]
```

Each arrow is a tool (or several interchangeable tools). A **combination** is any path from a starting artifact to a result. This is what makes "all possibilities" finite and complete:
- **Nodes** = artifact types (about 60: text kinds, image, vector, video, audio, 3D mesh/rig/scene, code repo, component, web page, live site, app binary, dataset, analytics, email, post, ad, deck, diagram, report, listing, payment, job application…).
- **Edges** = tools that transform one artifact into another (with the tool's interface: GUI, CLI, API, MCP, skill, library).
- **Paths** = combinations. All simple paths up to 7 steps from any input to any outcome node are enumerated (bounded and finite).

### 1.1 Capability profile (one per tool, researched)

```
slug          posthog
inputs        [live site]
outputs       [analytics data, session recordings, feature flags]
roles         [measure]
interface     [library, API, self-host]
drives        []                 # MCP/skills: which tools it can operate (e.g. Blender MCP → blender)
runs_on       [web, self-host]
cost          free tier / paid
quality       evidence: reel-proven · docs · tested
limits        ["EU hosting option", ...]
```

The profiles are the heavy part: 623 tools × ~1 minute of focused research each, from the existing card text first, then docs.

---

## 2. Outcome catalogue (C2)

Outcomes are the end nodes, grouped so the list stays readable. Each is a **result someone would pay for or show**. Starting set (~48), extended until every terminal artifact type is covered:

| Domain | Outcomes |
|---|---|
| **Web** | landing page · portfolio site · interactive 3D page · component kit · design system · docs site · e-commerce store · web app (SaaS) · browser extension · mobile app from a site |
| **Ship & run** | launch on a domain · transactional + marketing email · payments & subscriptions · auth · realtime backend · deploy & hosting · monitoring · local/offline AI app |
| **Security** | security review report · hardened release · secret-scanned repo · recon of own assets · CTF practice |
| **Design & brand** | brand identity · logo & type system · mockups · pitch deck · diagram/architecture map · poster/print |
| **Video & motion** | explainer video · launch video · UGC ad set · AI series · motion graphic · captioned short · music/SFX bed · voice-over · podcast clean-up |
| **3D** | 3D prop/model · rigged character · mocap animation · product exploded view · game asset pack · render/still |
| **Growth** | SEO lift · AI-assistant visibility · content calendar · newsletter · outbound campaign · DM automation · analytics funnel · personalised follow-up |
| **Agents & data** | personal agent · scraper/dataset · research brief · triage/classifier · automation workflow · local model setup |
| **Income & career** | sellable app/listing · freelance offer · job application pipeline · side-gig stack · digital product |
| **Learning** | learning path · practice project |

---

## 3. How the full map gets generated

```mermaid
flowchart TB
  CARDS[(623 tool cards<br/>+ prompts, skills, kits)] --> P1[Phase 1: profiles<br/>inputs/outputs/interface]
  P1 --> G[Artifact graph]
  O[Outcome catalogue] --> E[Phase 2: enumerate all paths<br/>input → outcome, ≤7 steps]
  G --> E
  E --> S[Collapse to slot chains<br/>interchangeable tools = one slot]
  S --> R[Phase 3: rank + write<br/>signature / standard / generated]
  REELS[87 reels] --> R
  WEB[Docs, repos, practice] --> R
  R --> DB[(Library: plays, slots, moves)]
  DB --> COV[Coverage report C1–C6]
  COV -->|gaps| P1
```

1. **Profiles** for every tool (§1.1). Shelf + card text gives a first guess; research confirms.
2. **Enumerate** every path from each input artifact to each outcome. Tools with the same input → output on the same step collapse into one **slot**. So a path becomes a **slot chain**: e.g. *explainer video* = `script [5 tools] → shots [9] → edit [6] → voice [7] → publish [4]` = 7,560 concrete combinations, all shown as one play with choices.
3. **Rank and write** at three depths:

| Tier | How many (estimate) | What it gets |
|---|---|---|
| **Signature plays** | ~60 | Hand-written and researched: best tool per slot, alternatives with *when to pick which*, full moves, reality check, proof idea, upgrade over the reel. |
| **Standard plays** | ~200 | One per outcome × distinct path: stages, slot tools ranked, one-line *why this order*, cost and effort, sources. |
| **Generated paths** | every remaining valid path (likely thousands) | Auto-described from the profiles; listed under their outcome; promote to standard with one click. |

4. **Pairs worth knowing** ("X + Y gives Z"): every edge where two tools from different shelves connect directly (e.g. *Gather → three.js* = photo to interactive 3D). These are the cross-shelf surprises, shown on both tools' pages.
5. **Coverage report** after every sync: C1–C6 counts, with the list behind each number.

---

## 4. Reels: every one strengthened (C5)

For each of the 78 reels + 9 pasted transcripts:
- tag it *process*, *advice*, *tool list* or *not doing*;
- every *process* reel → a signature or standard play, with a written **upgrade**: missing steps filled from the tool's docs, wrong names fixed (Zoho → Zuora, "Cloud" → Claude), weak tools swapped for better ones you already have, risky steps replaced with legal ones;
- every *tool list* reel → its tools placed into slots (C4);
- *advice* reels stay in ADVICE_PLAYBOOK, linked from the plays they inform (JOLT, trial closes, novelty).

---

## 5. Research (C6)

- **Order:** profiles for the tools on the paths first, then the rest; signature plays get the deepest pass.
- **Sources, in order:** existing card text and reel → official docs/README → repo examples/issues → practitioner write-ups. Each fact gets `{ url | reel, claim, verdict: confirmed | overstated | unverified, checked_on }`.
- **No invention:** a tool whose capability can't be confirmed keeps `unverified` and isn't used in signature plays.
- **Run as a workflow** (parallel research agents, one per shelf group, each writing structured profiles + moves to review files; a verifier agent checks a sample against sources). Rough size: ~12 research agents + 2 verifiers + 1 writer per tier. This is the most expensive part.

---

## 6. What changes in the Library

### Data
- `0005_combinations.sql`: `artifacts` (type list), `capabilities` (tool → input/output edges, interface, cost, evidence), `outcomes`, `play_slots` (play → stage → tool, rank, *when to pick*), `paths` (generated slot chains with combination counts), `pairs`.
- Content files for the hand-written layer (`outcomes.ts`, signature plays in `plays.ts`, moves in `moves.ts`); profiles in `capabilities.json` generated by research and reviewed, synced like the rest.

### Pages
| Page | What it does |
|---|---|
| `/library/outcomes` | All outcomes by domain; each shows how many paths, plays and concrete combinations reach it. |
| `/library/outcomes/<outcome>` | Every path to it as a slot chain (signature first); pick tools per slot and the page shows the resulting combination, its cost and effort. |
| **Builder** `/library/combine` | Pick any tools you have → the Library shows every outcome they can reach together and the missing step if one is needed ("add a voice tool to finish this"). The reverse question: *what can I make with what I've got?* |
| Tool page | "Combines with" (direct pairs, both directions), "Slots in" (every play/outcome and step it can fill), moves. |
| `/library/coverage` | The C1–C6 dashboard with lists behind each number: orphan tools, uncovered outputs, unwritten paths, unsourced claims. |
| Graph view | The artifact graph drawn as SVG: artifact nodes, tool-labelled edges; click a node to see everything that makes or uses it. |
| `/toolkit` | Public outcomes and plays (as now: private tools hidden), plus a public builder limited to public tools. |

---

## 7. Build phases (when you say go), each with its acceptance check

| Phase | Work | Done when |
|---|---|---|
| 1 | Artifact list, outcome catalogue, schema 0005, profile format | tests pass; catalogue covers every output type seen so far |
| 2 | **Research workflow:** capability profiles for all 623 tools + prompts/skills/kits | every tool has a profile; unverified ones marked |
| 3 | Graph build + path enumeration + slot collapse + combination counts | C2 and C3 at zero gaps |
| 4 | Signature plays (~60) incl. the 35 existing, all reels strengthened | C5 zero; each signature play sourced |
| 5 | Standard plays (~200) and generated paths; pairs | C1 and C4 zero (no orphan tools) |
| 6 | Moves for every tool that fills a signature or standard slot | every such tool has ≥1 sourced move |
| 7 | Pages: outcomes, builder, coverage, graph, tool-page additions, public | build + tests; signed-in page check like today |
| 8 | Final coverage run | C1–C6 all zero; report attached |

Rough size: the biggest Library change so far. Phases 2, 4 and 5 are agent-heavy (expect a large token spend). The rest is normal code.

---

## 8. Pushback and decisions to confirm at go

- **"All combinations" is defined by C1–C6 above**, not by a raw count: a literal list would run to billions, and almost all of it would be noise. Every concrete combination is still reachable, through slot choices and the builder.
- **Personal tools stay out of public combinations** (jobs, money), as today.
- **⛔ material never becomes a combination**, even if technically valid.
- **Research uses the web.** Tool names only, nothing about you.
- **Run mode:** a multi-agent workflow (fast, costly) or sequentially in this session (slower, cheaper). Say which when you give the go.
