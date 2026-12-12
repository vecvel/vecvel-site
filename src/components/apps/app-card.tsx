import Link from "next/link";
import type { CSSProperties } from "react";
import { toneStyle } from "@/lib/tone";
import { type Item, itemPath } from "@/types/apps";
import { AppBadges } from "./app-badges";
import { AppIcon } from "./app-icon";
import { PlatformIcons } from "./platform-icons";

/** Catalog card in the app's own colour (from its icon or the admin). Links to its page. */
export function AppCard({ app }: { app: Item }) {
  return (
    <Link
      href={itemPath(app)}
      className="tone-card flex h-full flex-col gap-4 rounded-md p-5"
      style={toneStyle(app.tone) as CSSProperties}
    >
      <div className="flex items-center gap-3">
        <AppIcon src={app.icon} title={app.title} size="md" />
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-base font-semibold">{app.title}</h3>
          <AppBadges app={app} showVersion={false} onTone />
        </div>
      </div>
      <p className="tone-sub line-clamp-3 text-sm leading-relaxed">
        {app.description}
      </p>
      <PlatformIcons
        platforms={app.platforms}
        className="tone-sub mt-auto text-inherit"
      />
    </Link>
  );
}

export function AppGrid({ apps }: { apps: Item[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {apps.map((app) => (
        <AppCard key={app.slug} app={app} />
      ))}
    </div>
  );
}
