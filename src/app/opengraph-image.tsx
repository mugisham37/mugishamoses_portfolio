import { site } from "@/content/site";
import { OG_SIZE, ogCard } from "@/lib/og";

export const alt = `${site.name} — ${site.role}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: `${site.name} · ${site.city}`, title: "Building things people use.", sub: site.role });
}
