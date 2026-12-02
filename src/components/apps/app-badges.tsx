import { cn } from "@/lib/utils";
import type { Item } from "@/types/apps";

const pill =
  "inline-flex items-center rounded-xs px-2 py-0.5 text-[11px] font-medium";

/** Category, release stage and version, in one consistent style. */
export function AppBadges({
  app,
  showVersion = true,
}: {
  app: Item;
  showVersion?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={cn(pill, "bg-surface-field text-muted-foreground")}>
        {app.category === "game" ? "Game" : "App"}
      </span>
      {app.versionMode === "beta" ? (
        <span
          className={cn(
            pill,
            "bg-warning/15 text-amber-700 dark:text-amber-300",
          )}
        >
          Beta
        </span>
      ) : null}
      {showVersion && app.version ? (
        <span className={cn(pill, "bg-surface-field text-muted-foreground")}>
          v{app.version}
        </span>
      ) : null}
    </div>
  );
}
