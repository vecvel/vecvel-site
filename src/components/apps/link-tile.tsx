import { ExternalLink } from "lucide-react";
import type { ComponentType } from "react";

interface LinkTileProps {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  /** When set, the tile shows a button to it. */
  href?: string;
  action: string;
  /** Button text on narrow screens. */
  shortAction: string;
  /** Shown instead of the button when there is no link yet. */
  emptyText?: string;
}

/**
 * One tile in the "Available on" and "GitHub" grids: a button, or a short
 * status. Placed on the app's .tone-card, so it takes the card's colours.
 */
export function LinkTile({
  icon: Icon,
  label,
  href,
  action,
  shortAction,
  emptyText = "Coming soon",
}: LinkTileProps) {
  return (
    <div className="tone-chip flex flex-col gap-3 rounded-sm p-3">
      <span className="flex items-center gap-2 text-sm font-medium">
        <Icon aria-hidden className="h-4 w-4" />
        {label}
      </span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="tone-button inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-xs font-semibold sm:px-3"
        >
          <span className="sm:hidden">{shortAction}</span>
          <span className="hidden sm:inline">{action}</span>
          <ExternalLink aria-hidden className="hidden h-3 w-3 sm:inline" />
        </a>
      ) : (
        <span className="tone-sub flex h-9 items-center text-xs">
          {emptyText}
        </span>
      )}
    </div>
  );
}

export function TileGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">{children}</div>
  );
}
