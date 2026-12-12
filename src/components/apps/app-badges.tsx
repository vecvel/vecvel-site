import { cn } from "@/lib/utils";
import type { Item } from "@/types/apps";

const pill =
  "inline-flex items-center rounded-xs px-2 py-0.5 text-[11px] font-medium";

/** Category, release stage and version, in one consistent style. */
export function AppBadges({
  app,
  showVersion = true,
  onTone = false,
}: {
  app: Item;
  showVersion?: boolean;
  /** Inside a .tone-card: chips take the card's ink instead of neutral grays. */
  onTone?: boolean;
}) {
  const neutral = onTone
    ? "tone-chip"
    : "bg-surface-field text-muted-foreground";
  const beta = onTone
    ? "tone-chip"
    : "bg-warning/15 text-amber-700 dark:text-amber-300";
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={cn(pill, neutral)}>
        {app.category === "game" ? "Game" : "App"}
      </span>
      {app.versionMode === "beta" ? (
        <span className={cn(pill, beta)}>Beta</span>
      ) : null}
      {showVersion && app.version ? (
        <span className={cn(pill, neutral)}>v{app.version}</span>
      ) : null}
    </div>
  );
}
