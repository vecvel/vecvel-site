import { PLATFORMS } from "@/lib/platforms";
import type { Item } from "@/types/apps";
import { LinkTile, TileGrid } from "./link-tile";

/**
 * The platforms the app supports, in the standard order: a store or download
 * button, or "Coming soon" when the link isn't there yet. Platforms the app
 * isn't on are left out.
 */
export function PlatformGrid({ app }: { app: Item }) {
  const isBeta = app.versionMode === "beta";
  return (
    <TileGrid>
      {app.platforms.map((key) => {
        const { label, icon, actionLabel, shortLabel } = PLATFORMS[key];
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
          />
        );
      })}
    </TileGrid>
  );
}
