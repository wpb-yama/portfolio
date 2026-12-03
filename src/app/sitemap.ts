import type { MetadataRoute } from "next";
import { sections, projectEntries, labEntries, articleEntries } from "@/lib/siteIndex";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...sections.map((e, i) => ({ url: e.url, priority: i === 0 ? 1 : 0.8 })),
    ...projectEntries.map((e) => ({ url: e.url, priority: 0.7 })),
    ...articleEntries.map((e) => ({ url: e.url, lastModified: e.date, priority: 0.6 })),
    ...labEntries.map((e) => ({ url: e.url, priority: 0.5 })),
  ];
}
