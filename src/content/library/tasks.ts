// The 17 task doors (LIBRARY_PLAN §5). Import-free: shared by the sync and the app.
// An item joins a task through the first stage whose rule matches it.
// Rules match on: sub = subcategory (case-insensitive substring), tag = any tag, slug = exact slug prefix, kind.

export type StageRule = {
  /** restrict to these kinds (filter) */
  only?: string[];
  name: string;
  sub?: string[];
  tag?: string[];
  slug?: string[];
  kind?: string[];
};
export type TaskDef = {
  slug: string;
  title: string;
  accent: string;
  blurb: string;
  stages: StageRule[];
};

export const TASKS: TaskDef[] = [
  {
    slug: "make-a-launch-video",
    title: "Make a launch video",
    accent: "orange",
    blurb: "From script to final export: everything you saved that helps.",
    stages: [
      {
        name: "Plan",
        slug: [
          "captions-reel-workflow",
          "you-are-here",
          "magi-motion",
          "rea-video",
          "fpv-cinematic",
          "stylized-3d-barber",
          "venice-gondola",
        ],
        tag: ["storyboard"],
      },
      {
        name: "Make",
        sub: ["video generation", "motion animation", "filmmaking ai"],
        slug: ["remotion", "hyperframes", "heygen-hyperframes"],
      },
      {
        name: "Sound",
        sub: [
          "sound effects music",
          "audio music voice",
          "ai audio generative",
        ],
      },
      {
        name: "Finish",
        sub: [
          "video editing",
          "media cli",
          "vfx resources",
          "lighting virtual",
        ],
      },
    ],
  },
  {
    slug: "design-a-landing-page",
    title: "Design a landing page that doesn't look AI-made",
    accent: "cyan",
    blurb: "Direction, components and motion for pages that look designed.",
    stages: [
      {
        name: "Direction",
        sub: ["web inspiration", "inspiration sites", "design systems refs"],
        slug: [
          "taste-skill",
          "impeccable",
          "hallmark",
          "unslop",
          "no-ai-slop",
          "skills",
          "extract-taste",
          "ai-design-skills",
          "five-levels-self-driving-landing-page",
        ],
      },
      {
        name: "Components",
        sub: ["react ui libraries", "ui code generation", "css effects"],
      },
      { name: "Motion", sub: ["web animation libraries"] },
      {
        name: "Ship",
        slug: ["posthog", "vercel", "resend", "lighthouse"],
        tag: ["analytics", "a-b-testing"],
      },
    ],
  },
  {
    slug: "build-a-brand-identity",
    title: "Build a brand identity",
    accent: "pink",
    blurb: "Research, mark, type and the assets that carry it.",
    stages: [
      {
        name: "Research",
        sub: ["branding identity"],
        kind: ["book"],
        slug: ["this-is-marketing"],
      },
      {
        name: "Mark & type",
        sub: ["fonts typography", "illustrations icons", "color tools"],
      },
      {
        name: "Assets",
        sub: ["mockups textures", "stock assets", "design agents"],
      },
      { name: "Present", sub: ["templates storytelling"] },
    ],
  },
  {
    slug: "make-3d-blender-work",
    title: "Make 3D / Blender work",
    accent: "orange",
    blurb: "Model, dress, animate and render.",
    stages: [
      { name: "Model", sub: ["3d cad modeling", "3d game assets"] },
      { name: "Assets", sub: ["blender addons"] },
      {
        name: "Animate",
        sub: ["motion capture cv"],
        slug: ["kimodo", "blender-skills", "mcp-blender", "blendrelay"],
      },
      {
        name: "Render",
        sub: ["3d webgl engines", "lighting virtual"],
        slug: ["54-blender-modifiers"],
      },
    ],
  },
  {
    slug: "generate-or-edit-images",
    title: "Generate or edit images",
    accent: "lilac",
    blurb: "Generate, edit, upscale, and the prompts that work.",
    stages: [
      { name: "Generate", sub: ["image generation"] },
      {
        name: "Edit",
        slug: [
          "birefnet",
          "qwen-image-layered",
          "adobe-firefly",
          "unlimited-svg",
        ],
      },
      { name: "Upscale", slug: ["magnific", "krea"] },
      { name: "Prompts", sub: ["image"], only: ["prompt"] },
    ],
  },
  {
    slug: "voice-music-sound",
    title: "Voice, music, sound",
    accent: "lilac",
    blurb: "Voiceover, music, effects and clean-up.",
    stages: [
      {
        name: "Voice",
        slug: [
          "elevenlabs",
          "voicebox",
          "voicestudio",
          "nari-labs-dia",
          "fish-speech",
          "vibevoice",
          "yap",
          "wispr-flow",
        ],
      },
      {
        name: "Music",
        slug: ["suno", "google-mixboard", "epidemic", "bensound"],
      },
      {
        name: "SFX",
        sub: ["sound effects music"],
        slug: ["mmaudio", "earshot"],
      },
      { name: "Clean", slug: ["adobe-podcast-enhance", "whisper"] },
    ],
  },
  {
    slug: "ship-a-web-app",
    title: "Ship a web app / backend",
    accent: "yellow",
    blurb: "Frontend, backend, payments, mail and deploy.",
    stages: [
      {
        name: "Frontend",
        sub: ["web js libraries", "state management", "code editors"],
      },
      { name: "Backend", sub: ["backend infrastructure"] },
      { name: "Payments & mail", slug: ["stripe", "resend", "upstash"] },
      {
        name: "Deploy",
        slug: ["coolify", "vercel-ai-sdk", "playwright", "puppeteer"],
      },
    ],
  },
  {
    slug: "build-an-ai-agent",
    title: "Build an AI agent",
    accent: "lilac",
    blurb: "Models, frameworks, tools and skills.",
    stages: [
      { name: "Models", sub: ["llms playgrounds"] },
      { name: "Framework", sub: ["ai dev sdks"] },
      { name: "Tools & MCP", sub: ["mcp servers"] },
      { name: "Skills", sub: ["agent skills", "ai infrastructure"] },
    ],
  },
  {
    slug: "run-models-locally",
    title: "Run models locally / cheaply",
    accent: "lilac",
    blurb: "What fits your machine, how to run it, how to route it.",
    stages: [
      { name: "Fit", slug: ["llmfit", "big-models-tiny-ram"] },
      { name: "Run", sub: ["local inference"] },
      {
        name: "Route",
        slug: [
          "openrouter",
          "freellmapi",
          "omniroute",
          "experiential-labs",
          "free-tokens",
          "millions-of-free-tokens",
        ],
      },
      {
        name: "Read",
        slug: [
          "freellmapi-setup-guide",
          "jev-complete-builders-guide",
          "laya-setup-guide",
        ],
      },
    ],
  },
  {
    slug: "scrape-automate-browser",
    title: "Scrape / automate the browser",
    accent: "yellow",
    blurb: "Scrape, drive a browser, automate the boring parts.",
    stages: [
      {
        name: "Scrape",
        slug: [
          "crawl4ai",
          "scrapling",
          "apify",
          "maxun",
          "olmocr",
          "google-maps-scraper-kit",
          "ultimate-web-scraper",
        ],
      },
      {
        name: "Browser",
        slug: [
          "browser-use",
          "ego-lite",
          "pinchtab",
          "playwright",
          "puppeteer",
          "api-anything",
        ],
      },
      { name: "Automate", slug: ["n8n", "nod", "langflow", "composio"] },
      { name: "Data", sub: ["dev directories apis"] },
    ],
  },
  {
    slug: "security-test",
    title: "Security-test something (authorised)",
    accent: "yellow",
    blurb:
      "Learn, scan, agents and hardening — on systems you're allowed to test.",
    stages: [
      {
        name: "Learn",
        slug: [
          "tryhackme",
          "cs50-introduction-to-cybersecurity",
          "free-learning-cybersecurity",
          "cisco-packet-tracer",
          "claude-red-guide",
        ],
      },
      { name: "Scan", slug: ["crt-sh", "security-audit-skill"] },
      { name: "Agents", slug: ["strix", "pentagi", "sapper-v2", "claude-red"] },
      { name: "Harden", sub: ["security testing"] },
    ],
  },
  {
    slug: "find-a-remote-job",
    title: "Find a remote job",
    accent: "ok",
    blurb: "Boards, preparation, tracking — and what to avoid.",
    stages: [
      { name: "Boards", sub: ["career jobs"] },
      { name: "Prepare", sub: ["career"], only: ["prompt"] },
      { name: "Track", kind: ["job"] },
      {
        name: "Practice",
        slug: ["leetcode", "leetcode-patterns", "datalemur"],
      },
    ],
  },
  {
    slug: "earn-on-the-side",
    title: "Earn on the side / buy a micro-SaaS",
    accent: "ok",
    blurb: "Gigs, selling, buying small businesses — and what to avoid.",
    stages: [
      { name: "Gigs", sub: ["side income"] },
      {
        name: "Sell",
        sub: ["creator marketplaces"],
        slug: ["whop", "walmart-marketplace-wfs", "nexdeal", "setapp"],
      },
      { name: "Buy", sub: ["startup acquisitions"] },
      {
        name: "Money tools",
        sub: [
          "trading agents",
          "market data platforms",
          "crypto exchanges",
          "monetization",
        ],
      },
    ],
  },
  {
    slug: "grow-an-audience",
    title: "Grow an audience / SEO / DMs",
    accent: "ok",
    blurb: "Search, social, DMs and outbound.",
    stages: [
      { name: "SEO", sub: ["seo tools"] },
      {
        name: "Social",
        slug: [
          "postiz",
          "creator-os",
          "social-agents",
          "9-faceless-youtube-niches",
        ],
      },
      { name: "DMs", slug: ["manychat", "fewchat", "openreply"] },
      { name: "Outbound", sub: ["email outbound"] },
    ],
  },
  {
    slug: "learn-something",
    title: "Learn something properly",
    accent: "bone",
    blurb: "Courses, video notes, books and practice.",
    stages: [
      {
        name: "Courses",
        sub: ["education reference", "free learning"],
        kind: ["learning_list"],
      },
      { name: "Video notes", kind: ["video"] },
      { name: "Books & guides", kind: ["book", "guide"] },
      {
        name: "Practice",
        slug: ["pydle", "checkio", "learn-git-branching", "build-your-own-x"],
      },
    ],
  },
  {
    slug: "present-pitch",
    title: "Present / pitch",
    accent: "pink",
    blurb: "Slides, diagrams and visuals.",
    stages: [
      {
        name: "Slides",
        sub: ["templates storytelling"],
        slug: ["oil-slide", "ppt-master"],
      },
      {
        name: "Diagrams",
        sub: ["diagrams sitemaps"],
        slug: [
          "napkin-ai",
          "diagram-design",
          "drawio-design",
          "anatomy",
          "tinycharts",
        ],
      },
      { name: "Visuals", sub: ["visual productivity"] },
    ],
  },
  {
    slug: "unwind",
    title: "Unwind",
    accent: "bone",
    blurb: "Films and books for when the work is done.",
    stages: [
      { name: "Films", kind: ["film", "game"] },
      { name: "Books", kind: ["book"] },
    ],
  },
];

/** Near-duplicates shown as one family (LIBRARY_BUILD_PLAN §3.2). Matched on slug prefix. */
export const FAMILIES: { key: string; label: string; slugs: RegExp }[] = [
  { key: "lut-stores", label: "LUT stores", slugs: /lut/ },
  {
    key: "transcription-gigs",
    label: "Transcription & data gigs",
    slugs: /^(rev|prolific|transcribeme|welocalize)/,
  },
  {
    key: "visitor-id",
    label: "Website visitor identification",
    slugs: /^(leadfeeder|rb2b|warmly)/,
  },
  { key: "higgsfield", label: "Higgsfield", slugs: /^higgsfield/ },
  {
    key: "playcanvas",
    label: "PlayCanvas",
    slugs: /^playcanvas|^engine$|^editor$/,
  },
  { key: "geolibre", label: "GeoLibre", slugs: /geolibre/ },
  {
    key: "nvidia-eagle",
    label: "NVIDIA Eagle / LocateAnything",
    slugs: /^(eagle|nvidia-locate-anything)/,
  },
  {
    key: "blender-skills",
    label: "Blender agent skills",
    slugs: /^blender-skills/,
  },
  {
    key: "blender-mcp",
    label: "Blender MCP servers",
    slugs: /^(mcp-blender-agent|blendrelay-mcp)/,
  },
  {
    key: "hidden-jobs",
    label: "Same-template “hidden jobs” network",
    slugs: /^(freejobs|unlistedremote|fresherify|hirecream|hiddenroles)/,
  },
  { key: "unslop", label: "Un-slop skills", slugs: /^unslop/ },
];

/** Entries kept only as warnings (verdict: don't use / be careful). */
export const WARN_SLUGS: Record<string, string> = {
  scantrader: "AVOID — testimonials may be simulated.",
  "cloud-workers": "High risk — in practice adult/dating persona chat work.",
  "turnitout-humanizer":
    "Reference only — AI-detector evasion, proprietary licence.",
  jobassist: "Poor reviews.",
  surveoo: "Pays about $2/hr.",
  "noise-app": "Content rights go to the platform.",
  cluely: "Check the brand history before using.",
};
