import type { Availability, GithubLinks, PlatformKey } from "@/lib/platforms";

export type { Availability, PlatformKey } from "@/lib/platforms";

export type AppCategory = "app" | "game";

/** An app or game as the public site sees it. */
export interface Item {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  category: AppCategory;
  versionMode?: "beta" | "public" | null;
  version: string | null;
  icon: string;
  buttonText?: string;
  keywords?: string[];
  operatingSystem?: string;
  applicationCategory?: string;
  /** Supported platforms in standard order. */
  platforms: PlatformKey[];
  availability: Availability;
  github: GithubLinks;
  /** Card colour as #rrggbb: the admin override, else the icon's colour; null for a neutral card. */
  tone: string | null;
  isFeatured?: boolean;
  sortOrder?: number;
  privacyPolicy?: string;
  termsOfService?: string;
  supportEmail?: string;
  updatedAt?: string;
}

/** Each category has its own section: apps at /apps, games at /games. */
export const CATEGORY_BASE: Record<AppCategory, string> = {
  app: "/apps",
  game: "/games",
};

export const CATEGORY_LABEL: Record<
  AppCategory,
  { one: string; many: string; title: string }
> = {
  app: { one: "app", many: "apps", title: "Apps" },
  game: { one: "game", many: "games", title: "Games" },
};

/** Public page of an app or game: /apps/{slug} or /games/{slug}. */
export const itemPath = (item: { slug: string; category: AppCategory }) =>
  `${CATEGORY_BASE[item.category]}/${item.slug}`;

/** Listing URL for a category, optionally filtered by platform ("desktop" groups macOS, Windows and Linux). */
export function listPath(
  category: AppCategory,
  platform?: PlatformKey | "desktop",
) {
  const base = CATEGORY_BASE[category];
  return platform ? `${base}?platform=${platform}` : base;
}
