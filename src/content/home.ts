import type { IconName } from "@/components/atoms/Icon";

// shortcut: every entry below is placeholder copy from the D4/D5 designs; swap for real data before launch

export type Service = {
  id: string;
  title: string;
  blurb: string;
  price: string;
  icon: IconName;
  accent: string;
  scope: string[];
  process: string[];
  timeline: string;
};

export const services: Service[] = [
  {
    id: "web",
    title: "Web Apps",
    blurb: "Fast, accessible web products from idea to launch.",
    price: "From $1,500",
    icon: "laptop",
    accent: "var(--color-yellow)",
    scope: ["Landing pages", "Web apps", "Dashboards"],
    process: ["Discover", "Design", "Build / Launch"],
    timeline: "2 – 8 weeks",
  },
  {
    id: "mobile",
    title: "Mobile Apps",
    blurb: "Cross-platform apps that feel native in the hand.",
    price: "From $2,000",
    icon: "phone",
    accent: "var(--color-cyan)",
    scope: ["iOS + Android", "Offline-first", "Store release"],
    process: ["Prototype", "Build", "Ship / Iterate"],
    timeline: "4 – 10 weeks",
  },
  {
    id: "design",
    title: "UI / UX Design",
    blurb: "Interfaces and design systems people enjoy using.",
    price: "From $800",
    icon: "palette",
    accent: "var(--color-pink)",
    scope: ["Product UI", "Design systems", "Prototypes"],
    process: ["Research", "Wireframe", "Polish / Handoff"],
    timeline: "1 – 4 weeks",
  },
  {
    id: "consulting",
    title: "Consulting",
    blurb: "Audits, performance and technical direction.",
    price: "On request",
    icon: "people",
    accent: "var(--color-lilac)",
    scope: ["Code audits", "Performance", "Architecture"],
    process: ["Review", "Report", "Pair / Follow-up"],
    timeline: "Days, not weeks",
  },
];

export const payVia = ["Card", "PayPal", "Mobile Money"];

export const steps = [
  { n: "01", title: "Understand the Brief", body: "Ask the right questions before any pixel.", icon: "search", img: "/home/step-1.webp" },
  { n: "02", title: "Design with Clarity", body: "Turn complexity into simple, usable screens.", icon: "pencil", img: "/home/step-2.webp" },
  { n: "03", title: "Build & Refine", body: "Ship, measure, improve — again and again.", icon: "rocket", img: "/home/step-3.webp" },
] as const satisfies readonly { n: string; title: string; body: string; icon: IconName; img: string }[];

export type ExpKind = "engineering" | "design" | "leadership" | "education";
export const experience: { years: string; role: string; org: string; note: string; kind: ExpKind[] }[] = [
  { years: "2025 – Now", role: "Senior Full-Stack Developer", org: "Company Name", note: "Leading web and mobile product builds.", kind: ["engineering", "leadership"] },
  { years: "2023 – 2025", role: "Frontend Developer", org: "Company Name", note: "Design systems and performance work.", kind: ["engineering", "design"] },
  { years: "2022 – 2023", role: "UI / UX Designer", org: "Studio Name", note: "Product design for early-stage startups.", kind: ["design"] },
  { years: "2021 – 2022", role: "Freelance Developer", org: "Self-employed", note: "Websites for small businesses.", kind: ["engineering"] },
  { years: "2018 – 2022", role: "BSc Computer Science", org: "University Name", note: "", kind: ["education"] },
];

/** 24 tools, keyed by a single letter like D5's keycaps */
export const toolGroups: { label: string; side: "left" | "right"; tools: { key: string; name: string }[] }[] = [
  {
    label: "Build",
    side: "left",
    tools: [
      { key: "N", name: "Next.js" }, { key: "R", name: "React" }, { key: "T", name: "TypeScript" },
      { key: "P", name: "PHP" }, { key: "A", name: "Astro" }, { key: "S", name: "Svelte" },
    ],
  },
  {
    label: "Design",
    side: "right",
    tools: [
      { key: "F", name: "Figma" }, { key: "A", name: "After Effects" }, { key: "I", name: "Illustrator" },
      { key: "C", name: "Cinema 4D" }, { key: "D", name: "DaVinci" }, { key: "Z", name: "Zeplin" },
    ],
  },
  {
    label: "Data",
    side: "left",
    tools: [
      { key: "S", name: "Supabase" }, { key: "Q", name: "SQL" }, { key: "D", name: "Drizzle" },
      { key: "G", name: "GraphQL" }, { key: "M", name: "MongoDB" }, { key: "R", name: "Redis" },
    ],
  },
  {
    label: "Ship",
    side: "right",
    tools: [
      { key: "D", name: "Docker" }, { key: "V", name: "Vercel" }, { key: "L", name: "Linux" },
      { key: "B", name: "Bun" }, { key: "C", name: "Cloudflare" }, { key: "F", name: "Fly.io" },
    ],
  },
];

export const beyond = [
  { title: "Open Source", body: "Small tools and components shared for other developers.", meta: "12 repos · 300+ stars" },
  { title: "Mentoring", body: "Helping new developers ship their first real project.", meta: "40+ students" },
  { title: "Community", body: "Talks and workshops at local tech meetups.", meta: "Kigali · 2023 – Now" },
];

export const beyondImages = [
  { src: "/home/beyond-1.webp", alt: "Speaking to a room at a meetup", w: 392, h: 352, cls: "col-span-2 row-span-1" },
  { src: "/home/beyond-2.webp", alt: "Glowing ring render from an open-source shader", w: 724, h: 352, cls: "col-span-4" },
  { src: "/home/beyond-3.webp", alt: "Hands on a laptop keyboard", w: 392, h: 262, cls: "col-span-2" },
  { src: "/home/beyond-4.webp", alt: "Workshop room with a flip chart", w: 298, h: 262, cls: "col-span-2" },
  { src: "/home/beyond-5.webp", alt: "Kigali skyline at night", w: 392, h: 262, cls: "col-span-2" },
];

export const testimonials = [
  { quote: "Moses took a messy idea and turned it into a product our users love. Fast, careful and calm under pressure.", name: "Jane Doe", role: "Founder, Company Name" },
  { quote: "The rare developer who cares about the pixels and the database equally. Our conversion went up the week we launched.", name: "Eric M.", role: "Product Lead, Studio Name" },
  { quote: "Clear communication, honest estimates, and a design system our whole team still uses.", name: "Aline K.", role: "Design Manager, Company Name" },
  { quote: "He found the performance problem three agencies missed — in an afternoon.", name: "David N.", role: "CTO, Startup Name" },
  { quote: "Working with Moses felt like adding a senior team, not a freelancer.", name: "Grace U.", role: "Operations, NGO Name" },
];

export const marquee = ["Deep Work", "Clean Code", "Coffee", "Flow State", "*Shipping", "Learning Every Day"];
