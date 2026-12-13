import { caseFor } from "@/content/cases";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { OG_SIZE, ogCard } from "@/lib/og";

export const alt = `A project by ${site.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug) ?? projects[0];
  return ogCard({ kicker: `${site.name} · ${p.year}`, title: p.title, sub: caseFor(p).summary, accent: p.accent });
}
