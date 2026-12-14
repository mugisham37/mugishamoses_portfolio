// The outcome catalogue (COMBINATIONS_PLAN §2): results worth making, each an end artifact reached from a start one.
// `via` artifacts must appear on a path for it to count (they are what makes this outcome different from its neighbours).
import type { Artifact } from "./artifacts.ts";

export const OUTCOME_DOMAINS = ["Web", "Ship & run", "Security", "Design & brand", "Video & motion", "3D", "Growth", "Agents & data", "Income & career", "Learning & making"] as const;
export type OutcomeDomain = (typeof OUTCOME_DOMAINS)[number];

export type OutcomeDef = { key: string; title: string; domain: OutcomeDomain; pitch: string; from: Artifact[]; goal: Artifact; via?: Artifact[]; plays?: string[] };

export const OUTCOMES: OutcomeDef[] = [
  // Web
  { key: "landing-page", title: "Landing page", domain: "Web", pitch: "A designed, live page that explains one thing and asks for one action.", from: ["idea"], goal: "site", via: ["wireframe", "page"], plays: ["un-slop-an-ai-built-site"] },
  { key: "portfolio-site", title: "Portfolio site with taste", domain: "Web", pitch: "Your work, presented from real references instead of defaults.", from: ["idea"], goal: "site", via: ["moodboard", "page"], plays: ["taste-dataset-design-skill"] },
  { key: "interactive-3d-page", title: "Interactive 3D page", domain: "Web", pitch: "A page built around a 3D object you can turn, scroll through or take apart.", from: ["idea", "image"], goal: "site", via: ["mesh", "page"], plays: ["award-style-interactive-landing-page", "3d-product-pages-for-online-sellers"] },
  { key: "component-kit", title: "Component kit", domain: "Web", pitch: "Reusable UI blocks you can drop into any project.", from: ["idea"], goal: "component", via: ["wireframe"], plays: ["agent-console-kit", "interfaces-for-ai-agents"] },
  { key: "design-system", title: "Design system", domain: "Web", pitch: "Your colours and type turned into components that agree with each other.", from: ["palette", "type"], goal: "component", plays: ["design-system-from-real-type"] },
  { key: "docs-site", title: "Docs or knowledge site", domain: "Web", pitch: "Written material turned into a searchable live site.", from: ["idea"], goal: "site", via: ["document"], plays: ["notes-to-searchable-docs"] },
  { key: "web-app", title: "Web app (SaaS)", domain: "Web", pitch: "A product with a backend, accounts and a way to pay.", from: ["idea"], goal: "revenue", via: ["backend"], plays: ["saas-from-idea-to-first-payment"] },
  { key: "online-store", title: "Online store", domain: "Web", pitch: "A live site that takes payments for what you sell.", from: ["idea"], goal: "revenue", via: ["site"], plays: ["small-store-that-ships"] },
  { key: "mobile-app", title: "Mobile app from a site", domain: "Web", pitch: "An existing site shipped to the app stores.", from: ["site", "codebase"], goal: "app", plays: ["put-a-website-in-the-app-stores"] },
  // Ship & run
  { key: "launch-on-a-domain", title: "Launch on your own domain", domain: "Ship & run", pitch: "Code to a live, indexed site that sends its own mail.", from: ["codebase", "page"], goal: "ranking", via: ["site"], plays: ["launch-a-product-domain"] },
  { key: "backend", title: "Backend with auth and data", domain: "Ship & run", pitch: "Accounts, a database and realtime, wired into the code.", from: ["idea"], goal: "codebase", via: ["backend"], plays: ["auth-data-realtime-backend"] },
  { key: "monitoring", title: "Usage monitoring", domain: "Ship & run", pitch: "See what people actually do on what you shipped.", from: ["site"], goal: "analytics", plays: ["see-what-users-actually-do"] },
  { key: "local-ai", title: "Private local AI", domain: "Ship & run", pitch: "Models that run on your machine, with no API bill or data leaving.", from: ["hardware", "codebase", "dataset"], goal: "localai", plays: ["private-ai-on-your-laptop"] },
  // Security
  { key: "security-review", title: "Security review report", domain: "Security", pitch: "Findings on a live product, written up for its owner.", from: ["site", "codebase"], goal: "deck", via: ["findings"], plays: ["security-review-as-a-service", "micro-saas-due-diligence"] },
  { key: "hardened-release", title: "Hardened release", domain: "Security", pitch: "An AI-built app scanned, attacked and fixed before it ships.", from: ["codebase", "site"], goal: "hardened", plays: ["make-an-ai-built-app-production-safe"] },
  { key: "security-skills", title: "Security skills, legally", domain: "Security", pitch: "Learn testing on labs and your own targets.", from: ["idea"], goal: "findings", via: ["skill"], plays: ["authorised-security-learning-track"] },
  // Design & brand
  { key: "brand-identity", title: "Brand identity", domain: "Design & brand", pitch: "A mark, a voice and a look that hold together.", from: ["idea"], goal: "brand", via: ["moodboard"], plays: ["brand-from-a-moodboard"] },
  { key: "type-system", title: "Logo and type system", domain: "Design & brand", pitch: "Typefaces chosen from real use, paired into a system.", from: ["idea"], goal: "type", plays: ["type-pairing-from-real-use"] },
  { key: "mockups", title: "Product mockups", domain: "Design & brand", pitch: "Your design shown on devices, packaging or print.", from: ["idea", "image"], goal: "mockup", plays: ["design-on-real-devices"] },
  { key: "pitch-deck", title: "Pitch deck", domain: "Design & brand", pitch: "Research turned into a deck that argues one thing.", from: ["idea"], goal: "deck", via: ["brief"], plays: ["sell-with-frameworks"] },
  { key: "diagram", title: "Architecture or process diagram", domain: "Design & brand", pitch: "A map of how something works, editable later.", from: ["idea"], goal: "diagram", plays: ["diagram-you-can-edit-later"] },
  { key: "poster", title: "Poster or print piece", domain: "Design & brand", pitch: "An image with type, ready to print.", from: ["idea"], goal: "print", plays: ["print-ready-poster"] },
  { key: "illustration-set", title: "Icon and illustration set", domain: "Design & brand", pitch: "A consistent set of drawings for a product or brand.", from: ["idea"], goal: "illustration", plays: ["consistent-icon-and-illustration-set"] },
  // Video & motion
  { key: "explainer-video", title: "Explainer video", domain: "Video & motion", pitch: "A script turned into a narrated, edited video.", from: ["idea"], goal: "cut", via: ["script", "voice"], plays: ["explainer-video-without-an-editor"] },
  { key: "launch-video", title: "Launch video of a product", domain: "Video & motion", pitch: "A film made from the live product itself.", from: ["site"], goal: "cut", plays: ["a-film-for-every-case-study"] },
  { key: "ugc-ads", title: "UGC ad set", domain: "Video & motion", pitch: "Many ad variants from one script, ready to test.", from: ["idea"], goal: "ad", via: ["script"], plays: ["ugc-ad-factory"] },
  { key: "ai-series", title: "AI series with consistent characters", domain: "Video & motion", pitch: "Episodes where the same characters and sets come back.", from: ["idea"], goal: "cut", via: ["image", "clip"], plays: ["consistent-character-ai-series"] },
  { key: "motion-graphic", title: "Motion graphic", domain: "Video & motion", pitch: "Animated type and shapes, made in code or a tool.", from: ["idea"], goal: "motion", plays: ["motion-graphic-in-code"] },
  { key: "captioned-short", title: "Captioned short from footage", domain: "Video & motion", pitch: "Raw footage cut, graded, captioned and posted.", from: ["photo"], goal: "post", via: ["cut"], plays: ["footage-to-captioned-short"] },
  { key: "soundtrack", title: "Music and sound bed", domain: "Video & motion", pitch: "Original music and effects for a video or game.", from: ["idea"], goal: "cut", via: ["music"], plays: ["original-sound-bed", "original-soundtrack-for-a-cut"] },
  { key: "voice-over", title: "Voice-over", domain: "Video & motion", pitch: "A written script read in a chosen voice.", from: ["idea", "script"], goal: "voice", plays: ["script-to-voice-over"] },
  { key: "music-release", title: "Music release", domain: "Video & motion", pitch: "A track made, released and grown into listeners.", from: ["idea"], goal: "audience", via: ["music"] },
  { key: "podcast", title: "Podcast or talk, cleaned up", domain: "Video & motion", pitch: "A recording edited, transcribed and posted.", from: ["recording"], goal: "post", plays: ["podcast-cleanup-and-post"] },
  // 3D
  { key: "3d-model", title: "3D model from an idea or image", domain: "3D", pitch: "A mesh you can render, print or put on a page.", from: ["idea", "image"], goal: "render", via: ["mesh"], plays: ["3d-without-blender"] },
  { key: "rigged-character", title: "Rigged, animated character", domain: "3D", pitch: "A character with bones and motion, exported for the web or a game.", from: ["idea", "image", "photo"], goal: "render", via: ["rig"], plays: ["agent-driven-3d-character-pipeline"] },
  { key: "mocap-animation", title: "Motion capture from video", domain: "3D", pitch: "A filmed movement turned into 3D animation.", from: ["photo", "clip"], goal: "mocap", plays: ["video-to-mocap"] },
  { key: "product-exploded-view", title: "Exploded product view", domain: "3D", pitch: "A product taken apart on screen, part by part.", from: ["idea", "image"], goal: "page", via: ["mesh"], plays: ["explain-a-product-in-3d"] },
  { key: "photo-to-3d", title: "Photos to a 3D scene", domain: "3D", pitch: "Real photos or a video turned into a scene you can move through.", from: ["photo"], goal: "scene", plays: ["photos-to-walkable-scene"] },
  { key: "game-assets", title: "Game or game assets", domain: "3D", pitch: "Models and scenes that run in a game engine.", from: ["idea", "image"], goal: "game", via: ["mesh"], plays: ["ai-meshes-into-a-playable-game"] },
  // Growth
  { key: "seo-lift", title: "Search lift", domain: "Growth", pitch: "Measured, then fixed, then measured again.", from: ["site"], goal: "ranking", via: ["analytics"], plays: ["get-found-locally-and-by-ai"] },
  { key: "ai-visibility", title: "Recommended by AI assistants", domain: "Growth", pitch: "Make assistants able to read and cite you.", from: ["site"], goal: "ranking", plays: ["local-business-ai-visibility-package"] },
  { key: "content-engine", title: "Content engine", domain: "Growth", pitch: "Ideas mined from what already works, posted on a schedule.", from: ["idea", "site"], goal: "post", via: ["script"], plays: ["content-engine"] },
  { key: "newsletter", title: "Newsletter", domain: "Growth", pitch: "Written issues sent to a list you own.", from: ["idea"], goal: "email", via: ["script"], plays: ["borrow-someone-elses-distribution"] },
  { key: "outbound", title: "Outbound campaign", domain: "Growth", pitch: "A list built from public data, contacted one by one.", from: ["site", "dataset", "idea"], goal: "email", via: ["leads"], plays: ["first-freelance-client-today"] },
  { key: "audience", title: "Audience from posts", domain: "Growth", pitch: "Posts that turn into followers and conversations.", from: ["idea", "script"], goal: "audience", via: ["post"], plays: ["posts-into-an-audience"] },
  { key: "follow-up", title: "Personalised follow-up", domain: "Growth", pitch: "Email triggered by what someone did, not a schedule.", from: ["site"], goal: "email", via: ["analytics"], plays: ["personalised-follow-up-from-behaviour"] },
  { key: "synthetic-research", title: "Idea tested before building", domain: "Growth", pitch: "Ask simulated customers before asking real ones.", from: ["idea"], goal: "deck", via: ["brief"], plays: ["test-an-idea-on-synthetic-customers"] },
  // Agents & data
  { key: "personal-agent", title: "Personal agent", domain: "Agents & data", pitch: "An agent with tools and memory that does work for you.", from: ["idea"], goal: "workflow", via: ["agent"], plays: ["your-own-agent-stack"] },
  { key: "dataset", title: "Dataset from the web", domain: "Agents & data", pitch: "Public pages turned into clean, structured rows.", from: ["site"], goal: "dataset", plays: ["web-pages-to-clean-dataset"] },
  { key: "research-brief", title: "Research brief", domain: "Agents & data", pitch: "Sources gathered, read and summarised.", from: ["idea"], goal: "document", via: ["brief"], plays: ["sourced-research-brief"] },
  { key: "meeting-notes", title: "Meeting notes and actions", domain: "Agents & data", pitch: "A call recorded, transcribed and turned into decisions.", from: ["recording"], goal: "document", plays: ["call-to-decisions-and-actions"] },
  { key: "triage", title: "Classifier and triage", domain: "Agents & data", pitch: "Incoming items sorted and routed automatically.", from: ["dataset"], goal: "workflow", plays: ["fast-classification-and-triage"] },
  { key: "automation", title: "Automation workflow", domain: "Agents & data", pitch: "A repeated task done without you.", from: ["idea"], goal: "workflow", plays: ["automate-a-repeated-task"] },
  { key: "media-ingest", title: "Videos into a searchable library", domain: "Agents & data", pitch: "Clips transcribed, classified and filed.", from: ["clip"], goal: "dataset", plays: ["reel-to-library-ingest-loop"] },
  // Income & career
  { key: "sell-an-app", title: "Sell or list an app", domain: "Income & career", pitch: "Turn a finished project into income or an exit.", from: ["codebase", "site"], goal: "sale", plays: ["earn-from-an-app-you-already-built"] },
  { key: "digital-product", title: "Digital product", domain: "Income & career", pitch: "Something you made, listed and paid for online.", from: ["idea"], goal: "revenue", via: ["listing"], plays: ["walmart-wfs-wholesale"] },
  { key: "freelance-offer", title: "Freelance offer", domain: "Income & career", pitch: "A skill packaged as an offer clients can buy.", from: ["skill"], goal: "revenue", via: ["listing"], plays: ["package-a-skill-as-an-offer"] },
  { key: "job-pipeline", title: "Job application pipeline", domain: "Income & career", pitch: "Targeted applications, tracked to an offer.", from: ["cv"], goal: "job", plays: ["remote-job-pipeline"] },
  { key: "hidden-jobs-outreach", title: "Hidden-jobs outreach", domain: "Income & career", pitch: "Companies hiring found directly and contacted before the job is posted.", from: ["cv"], goal: "email", via: ["leads"] },
  { key: "offer-negotiation", title: "Offer negotiation and follow-up", domain: "Income & career", pitch: "After the interview: the follow-up and the salary conversation, written well.", from: ["job"], goal: "email" },
  { key: "side-gig", title: "Side gig", domain: "Income & career", pitch: "Paid work that needs no interview.", from: ["skill", "cv"], goal: "job", plays: ["no-interview-side-gigs"] },
  { key: "market-insight", title: "Market research note", domain: "Income & career", pitch: "Market data read and written up (research, not trading advice).", from: ["idea"], goal: "document", via: ["market"], plays: ["market-research-note"] },
  { key: "business-setup", title: "Business setup", domain: "Income & career", pitch: "The company, contracts and paperwork behind selling.", from: ["idea"], goal: "legal", plays: ["paperwork-before-selling"] },
  // Learning & making
  { key: "learning-path", title: "Learning path", domain: "Learning & making", pitch: "A skill learned from free, structured material.", from: ["idea"], goal: "skill", plays: ["free-structured-learning-path"] },
  { key: "practice-project", title: "Practice project", domain: "Learning & making", pitch: "A skill turned into something built and shown.", from: ["skill"], goal: "site", plays: ["skill-into-shipped-project"] },
  { key: "future-self-letter", title: "Letter to your future self", domain: "Learning & making", pitch: "Goals written now and delivered later, to check yourself against.", from: ["idea"], goal: "email" },
  { key: "hardware-prototype", title: "Hardware prototype", domain: "Learning & making", pitch: "A working device with code on it.", from: ["idea"], goal: "hardware", plays: ["maker-track"] },
];
