// Roles: the verbs a tool can fill in a play. Import-free: shared by the sync (combination engine) and the app.
// A tool's roles come from its shelf (subcategory), unless ROLE_OVERRIDES names it.

export const ROLES = [
  "research", "plan", "design", "model", "generate", "edit", "build", "animate", "render",
  "sound", "voice", "host", "secure", "measure", "distribute", "sell", "automate", "present", "learn",
] as const;
export type Role = (typeof ROLES)[number];
export type Medium = "video" | "3d" | "web" | "image" | "any";

/** shelf (lower-case subcategory) → roles + medium */
export const SHELF_ROLES: Record<string, { roles: Role[]; medium: Medium }> = {
  "agent skills": { roles: ["automate", "build"], medium: "any" },
  "video generation": { roles: ["generate"], medium: "video" },
  "ui code generation": { roles: ["build", "design"], medium: "web" },
  "research experimental": { roles: ["learn"], medium: "any" },
  "audio music voice": { roles: ["voice", "sound"], medium: "video" },
  "llms playgrounds": { roles: ["research", "generate"], medium: "any" },
  "visual productivity": { roles: ["plan", "present"], medium: "any" },
  "image generation": { roles: ["generate"], medium: "image" },
  "local inference": { roles: ["automate"], medium: "any" },
  "design agents": { roles: ["design"], medium: "web" },
  "3d game assets": { roles: ["model", "generate"], medium: "3d" },
  "mcp servers": { roles: ["automate"], medium: "any" },
  "productivity automation": { roles: ["automate"], medium: "any" },
  "seo tools": { roles: ["distribute", "measure"], medium: "web" },
  "personal tools": { roles: ["plan"], medium: "any" },
  "social automation": { roles: ["distribute"], medium: "any" },
  "email outbound": { roles: ["distribute", "sell"], medium: "any" },
  "trading agents": { roles: ["research"], medium: "any" },
  "market data platforms": { roles: ["research"], medium: "any" },
  "legal business": { roles: ["plan"], medium: "any" },
  "startup acquisitions": { roles: ["sell"], medium: "any" },
  "meeting assistants": { roles: ["automate"], medium: "any" },
  "side income": { roles: ["sell"], medium: "any" },
  "cross industry": { roles: ["research"], medium: "any" },
  "templates storytelling": { roles: ["present"], medium: "any" },
  "mockups textures": { roles: ["design"], medium: "image" },
  "inspiration sites tab": { roles: ["research"], medium: "web" },
  "fonts typography": { roles: ["design"], medium: "any" },
  "stock assets": { roles: ["generate"], medium: "image" },
  "illustrations icons": { roles: ["design"], medium: "image" },
  "branding identity": { roles: ["design"], medium: "any" },
  "asset managers": { roles: ["plan"], medium: "any" },
  "diagrams sitemaps": { roles: ["plan", "present"], medium: "any" },
  "color tools": { roles: ["design"], medium: "any" },
  "ai dev sdks": { roles: ["build"], medium: "any" },
  "backend infrastructure": { roles: ["build", "host"], medium: "web" },
  "dev directories apis": { roles: ["build"], medium: "any" },
  "creative coding web": { roles: ["animate", "build"], medium: "web" },
  "motion capture cv": { roles: ["animate"], medium: "3d" },
  "security testing": { roles: ["secure"], medium: "web" },
  "web js libraries": { roles: ["build"], medium: "web" },
  "filmmaking ai": { roles: ["render", "edit"], medium: "video" },
  "code editors ide": { roles: ["build"], medium: "any" },
  "3d webgl engines": { roles: ["render", "animate"], medium: "3d" },
  "ai audio generative": { roles: ["sound"], medium: "video" },
  "hardware electronics": { roles: ["build"], medium: "any" },
  "education reference": { roles: ["learn"], medium: "any" },
  "vfx resources": { roles: ["edit"], medium: "video" },
  "blender addons": { roles: ["animate", "render"], medium: "3d" },
  "sound effects music": { roles: ["sound"], medium: "video" },
  "video editing multimedia": { roles: ["edit"], medium: "video" },
  "3d cad modeling": { roles: ["model"], medium: "3d" },
  "motion animation tools": { roles: ["animate"], medium: "video" },
  "lighting virtual production": { roles: ["render"], medium: "3d" },
  "media cli tools": { roles: ["edit"], medium: "video" },
  "react ui libraries": { roles: ["build", "design"], medium: "web" },
  "web animation libraries": { roles: ["animate"], medium: "web" },
  "web inspiration": { roles: ["research"], medium: "web" },
  "css effects backgrounds": { roles: ["design"], medium: "web" },
  "design systems refs": { roles: ["design"], medium: "web" },
};

/** Tools whose shelf undersells them. */
export const ROLE_OVERRIDES: Record<string, Role[]> = {
  resend: ["distribute", "build"],
  posthog: ["measure"],
  "google-search-console": ["measure", "distribute"],
  "google-analytics-ga4": ["measure"],
  "llms-txt": ["distribute"],
  vercel: ["host"],
  stripe: ["sell", "build"],
  strix: ["secure"],
  "sapper-v2": ["secure"],
  "crt-sh": ["secure", "research"],
  apify: ["research", "automate"],
  "browser-use": ["automate"],
  composio: ["automate"],
  kev: ["automate", "measure"],
  postiz: ["distribute"],
  arcads: ["generate"],
  "higgsfield-ai": ["generate"],
  "make-the-film": ["render", "generate"],
  "heygen-hyperframes": ["edit", "render"],
  remotion: ["edit", "render"],
  elevenlabs: ["voice"],
  "ppt-master": ["present"],
  "drawio-design": ["present", "plan"],
  setapp: ["sell"],
  trustmrr: ["sell"],
  sideprojectors: ["sell"],
  capacitor: ["build", "distribute"],
  hallmark: ["design"],
  "unslop-anything": ["design"],
  "21st-dev": ["build", "design"],
};

/** Medium inferred from a shelf; "any" fits every template. */
export function shelfOf(sub: string | null | undefined) {
  return SHELF_ROLES[(sub ?? "").toLowerCase().replace(/_/g, " ")];
}
export function rolesOf(slug: string, sub: string | null | undefined, kind?: string): Role[] {
  if (ROLE_OVERRIDES[slug]) return ROLE_OVERRIDES[slug];
  if (kind === "component" || kind === "kit") return ["build", "design"];
  return shelfOf(sub)?.roles ?? [];
}

/** Outcome templates: what the combination engine tries to fill with your tools. */
export const OUTCOMES: { key: string; title: string; medium: Medium; chain: Role[] }[] = [
  { key: "explainer-video", title: "Explainer video", medium: "video", chain: ["research", "generate", "edit", "sound", "distribute"] },
  { key: "3d-scene", title: "3D scene or character", medium: "3d", chain: ["model", "animate", "render"] },
  { key: "web-experience", title: "Interactive web experience", medium: "web", chain: ["design", "build", "animate", "host"] },
  { key: "secure-launch", title: "Secure product launch", medium: "web", chain: ["build", "secure", "host", "measure"] },
  { key: "growth-loop", title: "Measured growth loop", medium: "any", chain: ["measure", "automate", "distribute"] },
  { key: "brand-system", title: "Brand system", medium: "any", chain: ["research", "design", "present"] },
  { key: "content-engine", title: "Content engine", medium: "any", chain: ["research", "generate", "distribute"] },
  { key: "product-3d-page", title: "3D product page", medium: "any", chain: ["model", "render", "build", "host"] },
  { key: "research-brief", title: "Research brief / deck", medium: "any", chain: ["research", "automate", "present"] },
  { key: "sell-a-product", title: "Sell a product", medium: "any", chain: ["build", "sell", "distribute", "measure"] },
  { key: "voice-content", title: "Narrated content", medium: "video", chain: ["research", "voice", "edit", "distribute"] },
];
