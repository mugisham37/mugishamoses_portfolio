// The 7 Library groups (D12-01). Shared by the sync script and the app: keep it import-free.

export type GroupKey =
  "design" | "web" | "motion" | "ai" | "dev" | "career" | "learning" | "kits";

export const GROUPS: {
  key: GroupKey;
  label: string;
  short: string;
  accent: string;
  lens: string[];
}[] = [
  {
    key: "design",
    label: "Design",
    short: "DESIGN",
    accent: "pink",
    lens: ["designer", "creative"],
  },
  {
    key: "web",
    label: "Web",
    short: "WEB",
    accent: "cyan",
    lens: ["designer", "engineer"],
  },
  {
    key: "motion",
    label: "Motion & 3D",
    short: "MOTION",
    accent: "orange",
    lens: ["creative"],
  },
  {
    key: "ai",
    label: "AI",
    short: "AI",
    accent: "lilac",
    lens: ["engineer", "creative"],
  },
  {
    key: "dev",
    label: "Dev",
    short: "DEV",
    accent: "yellow",
    lens: ["engineer"],
  },
  {
    key: "career",
    label: "Career & Money",
    short: "CAREER",
    accent: "ok",
    lens: ["earner"],
  },
  {
    key: "learning",
    label: "Learning",
    short: "LEARNING",
    accent: "bone",
    lens: ["learner"],
  },
  {
    key: "kits",
    label: "Kits",
    short: "KITS",
    accent: "lilac",
    lens: ["designer", "engineer"],
  },
];

/** Toolkit_MD top folder → group. 06 Cross-Industry is mostly inspiration sites, so Design. */
export const FOLDER_GROUP: Record<string, GroupKey> = {
  "01_Graphic_Design": "design",
  "09_Design_Productivity_Misc": "design",
  "06_Cross_Industry": "design",
  "02_Web_Design": "web",
  "03_Motion_3D_VFX": "motion",
  "04_AI_Generative": "ai",
  "05_Development": "dev",
  "08_Career_Productivity": "career",
  "10_Finance_Trading": "career",
  "11_Marketing_Growth": "career",
  "12_Personal_Life_Utilities": "career",
  "07_Education_Reference": "learning",
};

export const LENSES = [
  "all",
  "designer",
  "engineer",
  "creative",
  "learner",
  "earner",
] as const;
export type Lens = (typeof LENSES)[number];

/** Card `industries[]` values that put an item under a lens (on top of its group's lens). */
export const LENS_INDUSTRIES: Record<Exclude<Lens, "all">, string[]> = {
  designer: ["graphic_design", "web_design", "branding"],
  engineer: ["development", "data_viz"],
  creative: ["motion_design", "video_editing", "3d_modeling", "vfx", "audio_music", "photography", "gaming"],
  learner: ["education", "research"],
  earner: ["career", "productivity"],
};

export const PRICING_LABEL: Record<string, string> = {
  free_open_source: "OPEN SOURCE",
  free: "FREE",
  freemium: "FREEMIUM",
  paid: "PAID",
  enterprise: "ENTERPRISE",
  pay_per_use: "PAY-PER-USE",
  free_trial_paid: "TRIAL",
  unknown: "PRICE ?",
};

/** Kinds the owner may switch public (shown on /toolkit). */
export const PUBLIC_KINDS = ["kit", "component", "tool", "repo", "play", "campaign", "skill"];

export const KIND_LABEL: Record<string, string> = {
  skill: "SKILL",
  tool: "TOOL",
  repo: "REPO",
  prompt: "PROMPT",
  guide: "GUIDE",
  video: "VIDEO NOTE",
  book: "BOOK",
  film: "FILM",
  game: "GAME",
  learning_list: "LEARNING LIST",
  platform: "PLATFORM",
  job: "JOB",
  kit: "KIT",
  component: "COMPONENT",
  play: "PLAY",
  campaign: "CAMPAIGN",
  reel: "REEL",
};
