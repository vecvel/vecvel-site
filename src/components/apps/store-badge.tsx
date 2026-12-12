import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StoreBadgeProps {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Small first line, e.g. "Download on the". */
  caption: string;
  /** Large second line, e.g. "App Store". */
  title: string;
  /** Without a link the badge is drawn as an outline (not available yet). */
  href?: string;
}

/**
 * Two-line download badge in the colours of the .tone-card it sits on. Used
 * for the "Available on" and "GitHub" links on an app's page.
 */
export function StoreBadge({
  icon: Icon,
  caption,
  title,
  href,
}: StoreBadgeProps) {
  const body = (
    <>
      <Icon aria-hidden className="h-6 w-6 shrink-0" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[10px] font-medium opacity-80">{caption}</span>
        <span className="text-base font-bold">{title}</span>
      </span>
    </>
  );
  const shape =
    "inline-flex items-center gap-3 rounded-lg py-2 pl-3 pr-5 sm:min-w-40";
  if (!href) return <div className={cn(shape, "tone-outline")}>{body}</div>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(shape, "tone-button hover:opacity-90")}
    >
      {body}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function BadgeRow({ children }: { children: ReactNode }) {
  // Full-width badges stacked on phones, side by side from sm up.
  return <div className="grid gap-2 sm:flex sm:flex-wrap">{children}</div>;
}
