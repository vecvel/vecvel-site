import Image from "next/image";
import { SVGIcon } from "@/components/common/svg-icon";
import { cn } from "@/lib/utils";

// Icons are clipped to the iOS corner radius (22.5% of the width), which also
// trims any square backing baked into an uploaded icon's corners.
const SIZES = {
  sm: "h-6 w-6 rounded-[22.5%]",
  md: "h-10 w-10 rounded-[22.5%]",
  lg: "h-16 w-16 rounded-[22.5%]",
} as const;

interface AppIconProps {
  src: string;
  title: string;
  size?: keyof typeof SIZES;
  priority?: boolean;
  className?: string;
}

/** App or game icon. SVG icons are tinted with the text color, images are shown as is. */
export function AppIcon({
  src,
  title,
  size = "md",
  priority,
  className,
}: AppIconProps) {
  const box = cn(SIZES[size], "shrink-0 object-cover", className);
  if (src.endsWith(".svg")) {
    return (
      <SVGIcon
        src={src}
        aria-label={title}
        role="img"
        className={cn(box, "text-foreground")}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={title}
      width={128}
      height={128}
      priority={priority}
      className={box}
    />
  );
}
