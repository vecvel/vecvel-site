"use client";

import { useEffect, useRef, useState } from "react";
import { AppSidebar } from "@/components/common/app-sidebar";
import { useCanvasScrollReset } from "@/components/common/use-canvas-scroll-reset";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { APP_NAME } from "@/data/constants";
import type { CatalogCounts } from "@/lib/dynamic-data";
import TextLogo from "./text-logo";

export function AppLayout({
  children,
  counts,
}: {
  children: React.ReactNode;
  counts: CatalogCounts;
}) {
  const [isMounted, setIsMounted] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useCanvasScrollReset(mainRef);

  useEffect(() => {
    if (!isMounted) {
      setIsMounted(true);
    }
  }, [isMounted]);

  if (!isMounted) {
    return (
      <div className="frame-surface fixed inset-0 z-100 flex flex-col items-center justify-center animate-in fade-in duration-500">
        {/* The logo's mountain, traced as an outline and then filled, on a loop. */}
        <svg
          viewBox="225 263 570 450"
          className="logo-loader h-16 w-20 text-foreground"
          role="img"
          aria-label={`Loading ${APP_NAME}`}
        >
          <path
            d="M245 693 462 283l66 121 46-81 201 370z"
            pathLength={100}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={16}
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <SidebarProvider>
      {/* The frame (sidebar and header) is one frosted graphite surface with no
          lines; the page content is a rounded canvas set into it. From md up
          the canvas scrolls on its own so its corners stay in place. */}
      <div className="frame-surface animate-in fade-in duration-700 flex min-h-dvh w-full md:h-dvh md:overflow-hidden">
        <AppSidebar counts={counts} />
        <div className="flex min-h-0 w-full min-w-0 flex-col">
          <header className="frame-surface frame-overlay sticky top-0 z-50 flex h-[calc(3.5rem+var(--safe-top))] w-full shrink-0 items-center justify-between gap-4 px-4 pt-(--safe-top) md:static">
            <div className="md:hidden flex items-center gap-2 ">
              <TextLogo />
            </div>

            <div className="ml-auto flex items-center gap-4">
              <SidebarTrigger className="md:hidden h-4 w-4 text-muted-foreground" />
            </div>
          </header>
          <main
            ref={mainRef}
            className="flex-1 rounded-t-xl bg-background p-6 md:overflow-y-auto md:rounded-none md:rounded-tl-xl"
          >
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
