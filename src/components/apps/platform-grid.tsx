import { PLATFORMS } from "@/lib/platforms";
import type { Item } from "@/types/apps";
import { BadgeRow, StoreBadge } from "./store-badge";

/**
 * A download badge for each platform the app supports, in the standard order.
 * A beta link gets the beta wording; a platform without a link yet shows an
 * outlined "Coming soon to" badge. Platforms the app isn't on are left out.
 */
export function PlatformGrid({ app }: { app: Item }) {
  const isBeta = app.versionMode === "beta";
  return (
    <BadgeRow>
      {app.platforms.map((key) => {
        const { label, icon, badge, betaBadge } = PLATFORMS[key];
        const entry = app.availability[key];
        const betaUrl = isBeta ? entry?.testerUrl : undefined;
        const href = betaUrl || entry?.url;
        const text = !href
          ? { caption: "Coming soon to", title: label }
          : betaUrl
            ? betaBadge
            : badge;
        return <StoreBadge key={key} icon={icon} href={href} {...text} />;
      })}
    </BadgeRow>
  );
}
