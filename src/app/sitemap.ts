import type { MetadataRoute } from "next";
import { pilotRelease } from "@/lib/pilot";

const SITE_URL = "https://cpgmoe-atlas-web.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(`${pilotRelease.generated_at}T00:00:00Z`);

  return [
    { path: "/", priority: 1 },
    { path: "/explore", priority: 0.95 },
    { path: "/spatial", priority: 0.85 },
    { path: "/tools", priority: 0.8 },
    { path: "/downloads", priority: 0.7 },
    { path: "/docs", priority: 0.6 },
  ].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: updated,
    changeFrequency: "monthly" as const,
    priority,
  }));
}
