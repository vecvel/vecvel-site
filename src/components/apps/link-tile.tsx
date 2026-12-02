import { ExternalLink } from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface LinkTileProps {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  /** When set, the tile shows a button to it. */
  href?: string;
  action: string;
  /** Button text on narrow screens. */
  shortAction: string;
  /** Shown instead of the button when there is no link. */
  emptyText: string;
  /** Dims the label when the item does not exist at all. */
  dimmed?: boolean;
}

/** One tile in the "Available on" and "GitHub" grids: a button, or a short status. */
export function LinkTile({
  icon: Icon,
  label,
  href,
  action,
  shortAction,
  emptyText,
  dimmed,
}: LinkTileProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-sm bg-surface-field p-3",
        dimmed && "text-muted-foreground",
      )}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <Icon aria-hidden className="h-4 w-4" />
        {label}
      </span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm bg-primary px-2 text-xs font-semibold text-primary-foreground sm:px-3"
        >
          <span className="sm:hidden">{shortAction}</span>
          <span className="hidden sm:inline">{action}</span>
          <ExternalLink aria-hidden className="hidden h-3 w-3 sm:inline" />
        </a>
      ) : (
        <span className="flex h-9 items-center text-xs text-muted-foreground">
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
