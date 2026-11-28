import type { MetadataRoute } from "next";

// Update manually only when substantive homepage content changes.
const LAST_CONTENT_UPDATE = new Date("2026-11-27");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://metagenzbukitcarmel.vercel.app",
      priority: 1,
      changeFrequency: "weekly",
      lastModified: LAST_CONTENT_UPDATE,
    },
  ];
}
