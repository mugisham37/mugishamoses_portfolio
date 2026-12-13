import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: process.env.LIBRARY_PUBLIC_TEASER === "true" ? ["/", "/library/about"] : "/",
      disallow: ["/kit", "/library"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
