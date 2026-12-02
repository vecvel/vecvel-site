import { PLATFORM_LIST } from "@/lib/platforms";
import type { Item } from "@/types/apps";
import { LinkTile, TileGrid } from "./link-tile";

/**
 * Every platform in the standard order, so all app pages read the same:
 * a store or download button, "Coming soon", or "Not available".
 */
export function PlatformGrid({ app }: { app: Item }) {
  const isBeta = app.versionMode === "beta";
  return (
    <TileGrid>
      {PLATFORM_LIST.map(({ key, label, icon, actionLabel, shortLabel }) => {
        const entry = app.availability[key];
        const betaUrl = isBeta ? entry?.testerUrl : undefined;
        return (
          <LinkTile
            key={key}
            icon={icon}
            label={label}
            href={betaUrl || entry?.url}
            action={betaUrl ? "Join the beta" : actionLabel}
            shortAction={betaUrl ? "Beta" : shortLabel}
            emptyText={entry ? "Coming soon" : "Not available"}
            dimmed={!entry}
          />
        );
      })}
    </TileGrid>
  );
}
