import type { Metadata } from "next";
import { AboutHero } from "@/components/sections/AboutHero";
import { AboutFacts } from "@/components/sections/AboutFacts";
import { Journey } from "@/components/sections/Journey";
import { Manifesto } from "@/components/sections/Manifesto";
import { ToolsRow } from "@/components/sections/ToolsRow";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description: `${site.name} is a developer and designer in ${site.city} building fast, clear web and mobile products.`,
};

/* D8 — about: portrait hero, numbers + 4-col facts, manifesto band, journey, tools */
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutFacts />
      <Manifesto />
      <Journey />
      <ToolsRow />
    </>
  );
}
