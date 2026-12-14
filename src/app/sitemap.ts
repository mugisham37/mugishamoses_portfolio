import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { publicItems } from "@/lib/library/public";
import { site } from "@/content/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const toolkit = await publicItems();
  const page = (path: string, priority: number) => ({ url: `${site.url}${path}`, changeFrequency: "monthly" as const, priority });
  return [
    page("", 1),
    page("/work", 0.9),
    ...projects.map((p) => ({ ...page(`/work/${p.slug}`, 0.8), lastModified: new Date(`${p.year}-12-31`) })),
    page("/about", 0.7),
    page("/contact", 0.6),
    ...(toolkit.length ? [page("/toolkit", 0.5), ...toolkit.map((i) => page(`/toolkit/${i.slug}`, 0.3))] : []),
    ...(process.env.LIBRARY_PUBLIC_TEASER === "true" ? [page("/library/about", 0.4)] : []),
  ];
}
