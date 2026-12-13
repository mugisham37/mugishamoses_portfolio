import { projects, type Project } from "./projects";

// shortcut: placeholder case-study copy (Halo Studio from D6, the rest written to match); replace with real write-ups

export type Chapter = { id: "problem" | "approach" | "solution" | "result"; title: string; body: string; highlight?: string };
export type Shot = { src: string; width: number; height: number; caption: string; tag: string; wide?: boolean };

export type CaseStudy = {
  client: string;
  timeline: string;
  summary: string;
  links: { site?: string; source?: string };
  chapters: Chapter[];
  gallery: Shot[];
  results: { value: number; prefix?: string; suffix?: string; decimals?: number; label: string }[];
  quote?: { text: string; by: string };
};

const CASES: Record<string, CaseStudy> = {
  "halo-studio": {
    client: "Halo Studio",
    timeline: "8 weeks",
    summary: "A brand website for a creative studio, built around a real-time 3D glass ring that reacts to the visitor's cursor.",
    links: { site: "https://example.com", source: "https://github.com/" },
    chapters: [
      { id: "problem", title: "A studio of light, on a flat website.", body: "Halo's old site was a grid of thumbnails. It said nothing about how their work feels — glass, glow, motion — and visitors left before the reel loaded." },
      { id: "approach", title: "Make the brand feel like light.", body: "The studio works with light and glass, so the site had to feel physical. I built a single real-time 3D object as the hero, kept everything else quiet, and let colour appear only where the visitor looks.", highlight: "only where the visitor looks" },
      { id: "solution", title: "One object, one lens, nothing else.", body: "A Three.js ring with a custom refraction shader follows the cursor. The work grid stays grey until hovered, when a colour lens reveals each piece. Every page is static and the 3D scene loads after first paint." },
      { id: "result", title: "Longer visits, faster pages.", body: "Visitors stay longer and enquiries now mention the site by name. The hero is interactive in under a second and the whole site scores 98 on Lighthouse." },
    ],
    gallery: [
      { src: "/work/halo-studio/hero-object.webp", width: 470, height: 142, caption: "Hero object", tag: "3D" },
      { src: "/work/halo-studio/mobile.webp", width: 470, height: 142, caption: "Mobile layout", tag: "Responsive" },
      { src: "/work/halo-studio/work-grid.webp", width: 960, height: 126, caption: "Work grid with colour lens", tag: "Interaction", wide: true },
    ],
    results: [
      { value: 38, prefix: "+", suffix: "%", label: "Time on site" },
      { value: 1.2, suffix: "s", decimals: 1, label: "Largest contentful paint" },
      { value: 98, label: "Lighthouse performance" },
    ],
    quote: { text: "It finally looks like the work we make.", by: "Studio Director, Halo Studio" },
  },
};

/** Generic chapters for projects without a written case yet, built from their card data. */
function draft(p: Project): CaseStudy {
  return {
    client: p.title,
    timeline: "6 weeks",
    summary: `${p.blurb} ${p.role} with ${p.stack.join(" and ")}.`,
    links: p.category === "open-source" ? { source: "https://github.com/" } : { site: "https://example.com" },
    chapters: [
      { id: "problem", title: "What wasn't working.", body: `${p.title} needed to do one job well, and the existing tools made it feel slow and noisy.` },
      { id: "approach", title: "Start from the one thing people do most.", body: `I mapped the single most common task and designed ${p.title} around it, so everything else could stay quiet.`, highlight: "everything else could stay quiet" },
      { id: "solution", title: `Built with ${p.stack.join(" + ")}.`, body: `A small, typed codebase with ${p.stack[0]} at the core, tested on real devices and shipped in weekly slices.` },
      { id: "result", title: "Shipped, measured, improved.", body: "Faster than what it replaced and easier to change — the numbers below come from the first month after launch." },
    ],
    gallery: [{ src: p.cover.src, width: p.cover.width, height: p.cover.height, caption: `${p.title} — main screen`, tag: p.stack[0], wide: true }],
    results: [
      { value: 2, suffix: "×", label: "Faster task completion" },
      { value: 0.9, suffix: "s", decimals: 1, label: "Largest contentful paint" },
      { value: 96, label: "Lighthouse performance" },
    ],
  };
}

export const caseFor = (p: Project): CaseStudy => CASES[p.slug] ?? draft(p);

export function neighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return { index: i, next: projects[(i + 1) % projects.length] };
}
