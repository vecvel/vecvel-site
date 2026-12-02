import Link from "next/link";
import { type Item, itemPath } from "@/types/apps";
import { AppBadges } from "./app-badges";
import { AppIcon } from "./app-icon";
import { PlatformIcons } from "./platform-icons";

/** Catalog card. The whole card links to /apps/{slug}. */
export function AppCard({ app }: { app: Item }) {
  return (
    <Link
      href={itemPath(app)}
      className="flex h-full flex-col gap-4 rounded-md bg-surface p-5"
    >
      <div className="flex items-center gap-3">
        <AppIcon src={app.icon} title={app.title} size="md" />
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-base font-semibold text-foreground">
            {app.title}
          </h3>
          <AppBadges app={app} showVersion={false} />
        </div>
      </div>
      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {app.description}
      </p>
      <PlatformIcons platforms={app.platforms} className="mt-auto" />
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
