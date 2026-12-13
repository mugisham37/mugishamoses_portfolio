import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${site.url}${path}`, changeFrequency: "monthly" as const, priority });
  return [
    page("", 1),
    page("/work", 0.9),
    ...projects.map((p) => ({ ...page(`/work/${p.slug}`, 0.8), lastModified: new Date(`${p.year}-12-31`) })),
    page("/about", 0.7),
    page("/contact", 0.6),
    ...(process.env.LIBRARY_PUBLIC_TEASER === "true" ? [page("/library/about", 0.4)] : []),
  ];
}
