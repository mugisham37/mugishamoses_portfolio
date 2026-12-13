// shortcut: placeholder projects and covers cut from the approved designs (D3/D6/D7); replace with real work
export type Category = "web" | "mobile" | "design" | "open-source";
export type Accent = "yellow" | "pink" | "cyan" | "lilac" | "orange" | "ok";

export type Project = {
  slug: string;
  title: string;
  year: number;
  blurb: string;
  category: Category;
  stack: string[];
  role: string;
  accent: Accent;
  cover: { src: string; width: number; height: number };
  /** grey source art: tint its colour layer with the accent so hover still "lights" it */
  tint: boolean;
  /** card silhouette in the strip — varied heights on one baseline (adrian A1) */
  shape: "tall" | "portrait" | "landscape" | "square";
};

export const CATEGORY_LABEL: Record<Category, string> = {
  web: "Web",
  mobile: "Mobile",
  design: "Design",
  "open-source": "Open source",
};

export const projects: Project[] = [
  {
    slug: "ledger",
    title: "Ledger",
    year: 2026,
    blurb: "A calm personal-finance dashboard.",
    category: "web",
    stack: ["React", "D3"],
    role: "Design + Build",
    accent: "yellow",
    cover: { src: "/work/ledger/cover.webp", width: 300, height: 187 },
    tint: true,
    shape: "square",
  },
  {
    slug: "tempo",
    title: "Tempo",
    year: 2025,
    blurb: "Music practice app with a live metronome.",
    category: "mobile",
    stack: ["React Native", "Expo"],
    role: "Design + Build",
    accent: "pink",
    cover: { src: "/work/tempo/cover.webp", width: 220, height: 372 },
    tint: true,
    shape: "tall",
  },
  {
    slug: "halo-studio",
    title: "Halo Studio",
    year: 2026,
    blurb: "Brand website with a real-time 3D hero.",
    category: "web",
    stack: ["Next.js", "Three.js"],
    role: "Design + Build",
    accent: "cyan",
    cover: { src: "/work/halo-studio/cover.webp", width: 958, height: 324 },
    tint: false,
    shape: "landscape",
  },
  {
    slug: "kit-ui",
    title: "Kit UI",
    year: 2025,
    blurb: "A design system and component library.",
    category: "design",
    stack: ["Figma", "React"],
    role: "Design",
    accent: "lilac",
    cover: { src: "/work/kit-ui/cover.webp", width: 260, height: 325 },
    tint: true,
    shape: "square",
  },
  {
    slug: "stride",
    title: "Stride",
    year: 2024,
    blurb: "Sneaker store with a 3D product viewer.",
    category: "web",
    stack: ["Shopify", "Three.js"],
    role: "Build",
    accent: "orange",
    cover: { src: "/work/stride/cover.webp", width: 226, height: 376 },
    tint: true,
    shape: "portrait",
  },
  {
    slug: "forge-cli",
    title: "Forge CLI",
    year: 2023,
    blurb: "A tiny CLI that scaffolds projects fast.",
    category: "open-source",
    stack: ["Node", "TypeScript"],
    role: "Author",
    accent: "ok",
    cover: { src: "/work/forge-cli/cover.webp", width: 300, height: 190 },
    tint: true,
    shape: "landscape",
  },
];
