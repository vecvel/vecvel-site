import { FileText, Headphones, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { type AppCategory, itemPath } from "@/types/apps";

export type AppSubpage = "privacy" | "terms" | "support";

const LINKS: { id: AppSubpage; label: string; icon: typeof ShieldCheck }[] = [
  { id: "privacy", label: "Privacy Policy", icon: ShieldCheck },
  { id: "terms", label: "Terms of Service", icon: FileText },
  { id: "support", label: "Support Desk", icon: Headphones },
];

/**
 * Privacy, terms and support links for an app or game. Used below the app details and as
 * tabs on the app's legal and support pages (`active` marks the current one).
 */
export function AppLegalLinks({
  item,
  active,
  onTone = false,
  className,
}: {
  item: { slug: string; category: AppCategory };
  active?: AppSubpage;
  /** Inside a .tone-card: take the card's colours. */
  onTone?: boolean;
  className?: string;
}) {
  return (
    <nav
      aria-label="App policies and support"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {LINKS.map(({ id, label, icon: Icon }) => {
        const isActive = id === active;
        return (
          <Link
            key={id}
            href={`${itemPath(item)}/${id}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-sm px-3 text-xs font-medium",
              onTone
                ? isActive
                  ? "tone-button"
                  : "tone-chip"
                : isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface text-muted-foreground",
            )}
          >
            <Icon aria-hidden className="h-3.5 w-3.5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
