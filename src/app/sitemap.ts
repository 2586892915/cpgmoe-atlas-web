import type { MetadataRoute } from "next";
import { listTissues, pilotRelease } from "@/lib/pilot";
import { fullGroups } from "@/lib/full-profiles";

const SITE_URL = "https://cpgmoe-atlas-web.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(`${pilotRelease.generated_at}T00:00:00Z`);

  const staticRoutes = [
    { path: "/", priority: 1 },
    { path: "/genome", priority: 0.95 },
    { path: "/atlas", priority: 0.9 },
    { path: "/spatial", priority: 0.9 },
    { path: "/tissues", priority: 0.9 },
    { path: "/browser", priority: 0.85 },
    { path: "/variants", priority: 0.85 },
    { path: "/tools", priority: 0.9 },
    { path: "/compare", priority: 0.7 },
    { path: "/downloads", priority: 0.6 },
    { path: "/help", priority: 0.6 },
    { path: "/methods", priority: 0.5 },
    { path: "/about", priority: 0.5 },
  ].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: updated,
    changeFrequency: "monthly" as const,
    priority,
  }));

  const tissueRoutes = listTissues().map((tissue) => ({
    url: `${SITE_URL}/tissues/${encodeURIComponent(tissue.tissue)}`,
    lastModified: updated,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  let cellTypeRoutes: MetadataRoute.Sitemap = [];
  try {
    cellTypeRoutes = fullGroups("celltype")
      .slice(0, 120)
      .map((group, index) => ({
        url: `${SITE_URL}/cell-types/${index}`,
        lastModified: updated,
        changeFrequency: "monthly" as const,
        priority: 0.4,
      }));
  } catch {
    cellTypeRoutes = [];
  }

  return [...staticRoutes, ...tissueRoutes, ...cellTypeRoutes];
}
