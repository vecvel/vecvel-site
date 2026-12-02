"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Check, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { BsWindowFullscreen } from "react-icons/bs";
import { useTheme } from "@/components/common/theme-provider";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="h-8 w-8 min-w-8">
        <Sun className="h-[1.2rem] w-[1.2rem] opacity-0" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: BsWindowFullscreen },
  ] as const;

  return (
    <Popover>
      <PopoverPrimitive.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 min-w-8 rounded-full border border-border/40 hover:bg-muted/80 focus-visible:ring-0"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Moon className="h-[1.1rem] w-[1.1rem] text-foreground transition-all" />
          ) : (
            <Sun className="h-[1.1rem] w-[1.1rem] text-foreground transition-all" />
          )}
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverContent
        align="end"
        className="w-40 p-1.5 rounded border bg-popover text-popover-foreground"
      >
        <div className="flex flex-col gap-0.5">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isActive = theme === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted/80 text-left outline-none",
                  isActive
                    ? "bg-muted/50 text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  {opt.label}
                </span>
                {isActive && (
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                )}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
