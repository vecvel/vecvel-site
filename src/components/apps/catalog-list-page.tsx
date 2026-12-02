import { Gamepad2, LayoutGrid } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { APP_NAME } from "@/data/constants";
import {
  getCatalogCounts,
  getDynamicApps,
  getDynamicSiteSettings,
  type PlatformFilter,
} from "@/lib/dynamic-data";
import { isPlatformKey, PLATFORM_LIST, PLATFORMS } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import { type AppCategory, CATEGORY_LABEL, listPath } from "@/types/apps";
import { AppGrid } from "./app-card";
import { EmptyState, PageHeader } from "./page-header";

export type ListSearchParams = Promise<{ platform?: string; type?: string }>;

async function readPlatform(searchParams: ListSearchParams) {
  const params = await searchParams;
  const platform: PlatformFilter | undefined =
    params.platform === "desktop" || isPlatformKey(params.platform)
      ? params.platform
      : undefined;
  return { platform, type: params.type };
}

function headingFor(category: AppCategory, platform?: PlatformFilter) {
  const { many, title } = CATEGORY_LABEL[category];
  if (platform === "desktop") return `Desktop ${many}`;
  if (platform) return `${PLATFORMS[platform].label} ${many}`;
  return title;
}

function descriptionFor(
  category: AppCategory,
  platform: PlatformFilter | undefined,
  settings: Record<string, string>,
) {
  if (category === "game") {
    return (
      settings.games_page_subtitle ||
      "Small, focused games without ads or tracking."
    );
  }
  return (
    (platform && settings[`${platform}_page_subtitle`]) ||
    settings.apps_page_subtitle ||
    "Clean, useful apps. Pick a platform to see what runs on your device."
  );
}

export async function catalogListMetadata(
  category: AppCategory,
  searchParams: ListSearchParams,
): Promise<Metadata> {
  const [{ platform }, settings] = await Promise.all([
    readPlatform(searchParams),
    getDynamicSiteSettings(),
  ]);
  const brand = settings.site_name || APP_NAME;
  return {
    title: `${headingFor(category, platform)} - ${brand}`,
    description: descriptionFor(category, platform, settings),
    alternates: { canonical: listPath(category, platform) },
  };
}

/** /apps and /games: one category, filtered by platform with ?platform=. */
export async function CatalogListPage({
  category,
  searchParams,
}: {
  category: AppCategory;
  searchParams: ListSearchParams;
}) {
  const { platform, type } = await readPlatform(searchParams);
  // Games used to be listed at /apps?type=game.
  if (category === "app" && type === "game")
    permanentRedirect(listPath("game", platform));

  const [items, counts, settings] = await Promise.all([
    getDynamicApps({ platform, category }),
    getCatalogCounts(),
    getDynamicSiteSettings(),
  ]);
  const platformCounts = counts[category].platforms;
  const filters = [
    { label: "All", href: listPath(category), active: !platform },
    ...PLATFORM_LIST.filter((p) => platformCounts[p.key] > 0).map((p) => ({
      label: p.label,
      href: listPath(category, p.key),
      active: platform === p.key,
    })),
  ];

  return (
    <div className="space-y-8 pb-8">
      <PageHeader
        title={headingFor(category, platform)}
        description={descriptionFor(category, platform, settings)}
      />

      {filters.length > 2 ? (
        <nav aria-label="Filter by platform" className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter.href}
              href={filter.href}
              aria-current={filter.active ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-sm px-3 text-xs font-medium",
                filter.active
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface text-muted-foreground",
              )}
            >
              {filter.label}
            </Link>
          ))}
        </nav>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          icon={
            category === "game" ? (
              <Gamepad2 className="h-8 w-8" />
            ) : (
              <LayoutGrid className="h-8 w-8" />
            )
          }
          title="Nothing here yet"
          description={`We haven't published any ${CATEGORY_LABEL[category].many} for this platform yet.`}
        />
      ) : (
        <AppGrid apps={items} />
      )}
    </div>
  );
}
