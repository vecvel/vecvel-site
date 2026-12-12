import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { toneStyle } from "@/lib/tone";
import { CATEGORY_LABEL, type Item, itemPath, listPath } from "@/types/apps";
import { AppIcon } from "./app-icon";
import { AppLegalLinks, type AppSubpage } from "./app-legal-links";
import { PlatformIcons } from "./platform-icons";

const TITLES: Record<AppSubpage, string> = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  support: "Support Desk",
};

/** Breadcrumb, app identity and policy/support tabs for /apps/{slug}/{privacy|terms|support}. */
export function AppSubpageHeader({
  app,
  page,
  brand,
}: {
  app: Item;
  page: AppSubpage;
  brand: string;
}) {
  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href={listPath(app.category)}>
          {CATEGORY_LABEL[app.category].title}
        </Link>
        <ChevronRight aria-hidden className="h-3 w-3" />
        <Link href={itemPath(app)}>{app.title}</Link>
        <ChevronRight aria-hidden className="h-3 w-3" />
        <span className="text-foreground">{TITLES[page]}</span>
      </nav>

      {/* The app's own colour, as on its card and main page. */}
      <div
        className="tone-card space-y-5 rounded-md p-5 sm:p-7"
        style={toneStyle(app.tone) as CSSProperties}
      >
        <div className="flex items-center gap-4">
          <AppIcon src={app.icon} title={app.title} size="md" />
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              {app.title} {TITLES[page]}
            </h1>
            <div className="tone-sub flex flex-wrap items-center gap-3 text-xs">
              <span>Published by {brand}</span>
              {app.version ? <span>v{app.version}</span> : null}
              <PlatformIcons
                platforms={app.platforms}
                className="tone-sub text-inherit"
              />
            </div>
          </div>
        </div>

        <AppLegalLinks item={app} active={page} onTone />
      </div>
    </div>
  );
}
