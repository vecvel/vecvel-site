import type { MetadataRoute } from "next";
import { WEB_URL } from "@/data/constants";
import { getActiveApps, getCatalogCounts } from "@/lib/dynamic-data";
import { PLATFORM_KEYS } from "@/lib/platforms";
import { type AppCategory, itemPath, listPath } from "@/types/apps";

export const dynamic = "force-dynamic";

const CATEGORIES: AppCategory[] = ["app", "game"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, counts] = await Promise.all([
    getActiveApps(),
    getCatalogCounts(),
  ]);
  const now = new Date();

  const pages = ["", "/about", "/contact", "/privacy", "/terms"].map(
    (route) => ({
      url: `${WEB_URL}${route}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: route === "" ? 1.0 : 0.8,
    }),
  );

  const lists = CATEGORIES.filter((c) => counts[c].all > 0).flatMap(
    (category) =>
      [
        listPath(category),
        ...PLATFORM_KEYS.filter(
          (key) => counts[category].platforms[key] > 0,
        ).map((p) => listPath(category, p)),
      ].map((path, index) => ({
        url: `${WEB_URL}${path}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: index === 0 ? 0.8 : 0.7,
      })),
  );

  const itemRoutes = items.flatMap((item) => {
    const lastModified = item.updatedAt ? new Date(item.updatedAt) : now;
    const base = `${WEB_URL}${itemPath(item)}`;
    return [
      {
        url: base,
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      },
      ...["privacy", "terms", "support"].map((page) => ({
        url: `${base}/${page}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ];
  });

  // /protected_vecvel/ and /api/admin/ are left out on purpose.
  return [...pages, ...lists, ...itemRoutes];
}
