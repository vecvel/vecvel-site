import { and, asc, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "@/db/client";
import { appsCatalog, pagesContent, siteSettings } from "@/db/schema";
import { readIconTone } from "@/lib/icon-tone";
import {
  DESKTOP_KEYS,
  PLATFORM_KEYS,
  type PlatformKey,
  platformsOf,
} from "@/lib/platforms";
import { isHexColour } from "@/lib/tone";
import type { AppCategory, Item } from "@/types/apps";

/** Convert an apps_catalog row into the shape the public site uses. */
export function formatAppItem(row: typeof appsCatalog.$inferSelect): Item {
  const availability = row.availability || {};
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    longDescription: row.longDescription || undefined,
    category: row.category === "game" ? "game" : "app",
    version: row.version || null,
    versionMode: (row.versionMode as "beta" | "public") || "public",
    icon: row.icon,
    buttonText: row.buttonText || undefined,
    keywords: row.keywords || [],
    operatingSystem: row.operatingSystem || undefined,
    applicationCategory: row.applicationCategory || undefined,
    platforms: platformsOf(availability),
    availability,
    github: row.github || {},
    tone: isHexColour(row.toneOverride)
      ? row.toneOverride
      : isHexColour(row.tone)
        ? row.tone
        : null,
    isFeatured: row.isFeatured ?? false,
    sortOrder: row.sortOrder ?? 0,
    privacyPolicy: row.privacyPolicy || undefined,
    termsOfService: row.termsOfService || undefined,
    supportEmail: row.supportEmail || undefined,
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : undefined,
  };
}

/** Platform filter: a single platform, or "desktop" for macOS, Windows and Linux. */
export type PlatformFilter = PlatformKey | "desktop";

const matchesPlatform = (item: Item, filter: PlatformFilter) =>
  filter === "desktop"
    ? item.platforms.some((p) => DESKTOP_KEYS.includes(p))
    : item.platforms.includes(filter);

// Public data is cached across requests and tagged; admin writes expire the
// tags (see lib/cache-tags.ts), and an hour is the backstop. Errors are thrown
// inside the cached functions so a failed query is never cached as empty.
const CACHE_SECONDS = 3600;

// Reads the card colour of icons that have none yet (new apps, changed icons)
// and saves it, so each icon is read once. A failed read is retried next time.
async function fillIconTones(rows: (typeof appsCatalog.$inferSelect)[]) {
  const missing = rows.filter((row) => row.tone === null && row.icon);
  await Promise.all(
    missing.map(async (row) => {
      const tone = await readIconTone(row.icon);
      if (!tone) return;
      row.tone = tone;
      await db
        .update(appsCatalog)
        .set({ tone })
        .where(eq(appsCatalog.id, row.id));
    }),
  );
}

const loadActiveApps = unstable_cache(
  async (): Promise<Item[]> => {
    const rows = await db
      .select()
      .from(appsCatalog)
      .where(eq(appsCatalog.isActive, true))
      .orderBy(asc(appsCatalog.sortOrder), desc(appsCatalog.createdAt));
    await fillIconTones(rows);
    return rows.map(formatAppItem);
  },
  ["active-apps"],
  { tags: ["catalog"], revalidate: CACHE_SECONDS },
);

/** All active apps and games in display order. */
export const getActiveApps = cache(async (): Promise<Item[]> => {
  try {
    return await loadActiveApps();
  } catch (error) {
    console.error("Error fetching apps from DB:", error);
    return [];
  }
});

export async function getDynamicApps(
  options: {
    platform?: PlatformFilter;
    category?: AppCategory;
    featured?: boolean;
  } = {},
): Promise<Item[]> {
  const { platform, category, featured } = options;
  const apps = await getActiveApps();
  return apps.filter(
    (app) =>
      (!platform || matchesPlatform(app, platform)) &&
      (!category || app.category === category) &&
      (featured === undefined || app.isFeatured === featured),
  );
}

export async function getFeaturedDynamicApps(limit = 12): Promise<Item[]> {
  const apps = await getDynamicApps({ featured: true });
  return apps.slice(0, limit);
}

export async function getDynamicAppBySlug(slug: string): Promise<Item | null> {
  const clean = slug.trim().toLowerCase();
  const apps = await getActiveApps();
  return apps.find((app) => app.slug.toLowerCase() === clean) ?? null;
}

export interface CategoryCounts {
  all: number;
  platforms: Record<PlatformKey, number>;
}

/** Per-category counts that drive the sidebar: a platform with nothing published is hidden. */
export type CatalogCounts = Record<AppCategory, CategoryCounts>;

export async function getCatalogCounts(): Promise<CatalogCounts> {
  const apps = await getActiveApps();
  const empty = (): CategoryCounts => ({
    all: 0,
    platforms: Object.fromEntries(PLATFORM_KEYS.map((k) => [k, 0])) as Record<
      PlatformKey,
      number
    >,
  });
  const counts: CatalogCounts = { app: empty(), game: empty() };
  for (const item of apps) {
    const bucket = counts[item.category];
    bucket.all += 1;
    for (const p of item.platforms) bucket.platforms[p] += 1;
  }
  return counts;
}

const loadPageContent = unstable_cache(
  async (slug: string) => {
    const rows = await db
      .select()
      .from(pagesContent)
      .where(eq(pagesContent.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  },
  ["page-content"],
  { tags: ["pages"], revalidate: CACHE_SECONDS },
);

export async function getDynamicPageContent(slug: string) {
  try {
    return await loadPageContent(slug);
  } catch (error) {
    console.error(`Error fetching page ${slug} from DB:`, error);
    return null;
  }
}

// Keys like GOOGLE_CLIENT_SECRET hold credentials (stored by lib/google-drive).
// Public settings use lowercase keys, so upper-case ones never leave the server.
const isPrivateSetting = (key: string) => /^[A-Z0-9_]+$/.test(key);

const loadSiteSettings = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const rows = await db.select().from(siteSettings);
    return Object.fromEntries(
      rows.filter((r) => !isPrivateSetting(r.key)).map((r) => [r.key, r.value]),
    );
  },
  ["site-settings"],
  { tags: ["site-settings"], revalidate: CACHE_SECONDS },
);

/** Public site settings, without stored credentials. */
export const getDynamicSiteSettings = cache(
  async (): Promise<Record<string, string>> => {
    try {
      return await loadSiteSettings();
    } catch (error) {
      console.error("Error fetching site settings from DB:", error);
      return {};
    }
  },
);
