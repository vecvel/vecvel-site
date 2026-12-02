import { PLATFORMS, type PlatformKey } from "@/lib/platforms";
import { cn } from "@/lib/utils";

/** Row of small platform icons, labelled for screen readers. */
export function PlatformIcons({
  platforms,
  className,
}: {
  platforms: PlatformKey[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-2 text-muted-foreground",
        className,
      )}
    >
      {platforms.map((key) => {
        const { icon: Icon, label } = PLATFORMS[key];
        return (
          <li key={key} title={label}>
            <Icon aria-hidden className="h-3.5 w-3.5" />
            <span className="sr-only">{label}</span>
          </li>
        );
      })}
    </ul>
  );
}
