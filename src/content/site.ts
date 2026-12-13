// shortcut: placeholder contact details from the designs, replace with real ones before launch
export const site = {
  // shortcut: placeholder domain; set NEXT_PUBLIC_SITE_URL to the real one before launch
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://moses.dev",
  name: "Moses",
  /** greyscale, background removed — sampled into particles (560px is plenty: the shader samples at 420) */
  portrait: "/portrait/source.webp",
  role: "Developer · Designer · Builder",
  description: "Moses — developer & designer building fast, clear digital products.",
  email: "hello@moses.dev",
  city: "Kigali",
  timeZone: "Africa/Kigali",
  available: true,
  socials: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "X", href: "https://x.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
  ],
  nav: [
    { label: "Work", href: "/work", count: 14 },
    { label: "Services", href: "/#services", count: 4 },
    { label: "About", href: "/about" },
    { label: "Writing", href: "/writing", count: 6 },
    { label: "Contact", href: "/contact" },
  ],
} as const;
