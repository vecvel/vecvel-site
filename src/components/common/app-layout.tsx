"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AppSidebar } from "@/components/common/app-sidebar";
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

  // From md up the canvas is its own scroll area. Next.js would scroll it only
  // as far as the new page's first element, hiding the top padding, so jump
  // to the top as soon as a link to another page is followed. The new page
  // then starts in view and Next.js leaves the scroll alone.
  useEffect(() => {
    const toTop = () => mainRef.current?.scrollTo(0, 0);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      if (!link || link.target === "_blank" || event.defaultPrevented) return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        url.pathname !== window.location.pathname
      )
        toTop();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", toTop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", toTop);
    };
  }, []);

  useEffect(() => {
    if (!isMounted) {
      setIsMounted(true);
    }
  }, [isMounted]);

  if (!isMounted) {
    return (
      <div className="frame-surface fixed inset-0 z-100 flex flex-col items-center justify-center animate-in fade-in duration-500">
        <div className="tone-card hero-tone mb-6 rounded-2xl p-5 animate-pulse">
          <Image
            src="/logo-transparent.png"
            alt={`${APP_NAME} Logo`}
            width={64}
            height={64}
            priority
            fetchPriority="high"
            loading="eager"
            className="dark:invert"
          />
        </div>
        <div className="scale-125">
          <TextLogo />
        </div>
        <div className="mt-8 h-1 w-28 overflow-hidden rounded-full bg-sidebar-accent">
          <div className="loading-bar h-full w-1/3 rounded-full bg-[#b4652f] dark:bg-[#e0a77f]" />
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      {/* The frame (sidebar and header) is one frosted copper surface with no
          lines; the page content is a rounded canvas set into it. From md up
          the canvas scrolls on its own so its corners stay in place. */}
      <div className="frame-surface animate-in fade-in duration-700 flex min-h-dvh w-full md:h-dvh md:overflow-hidden">
        <AppSidebar counts={counts} />
        <div className="flex min-h-0 w-full min-w-0 flex-col">
          <header className="frame-surface sticky top-0 z-50 flex h-[calc(3.5rem+var(--safe-top))] w-full shrink-0 items-center justify-between gap-4 px-4 pt-(--safe-top) md:static">
            <div className="md:hidden flex items-center gap-2 ">
              <TextLogo />
            </div>

            <div className="ml-auto flex items-center gap-4">
              <SidebarTrigger className="md:hidden h-4 w-4 text-muted-foreground" />
            </div>
          </header>
          <main
            ref={mainRef}
            className="flex-1 rounded-t-xl bg-background p-6 md:mr-2 md:mb-2 md:overflow-y-auto md:rounded-xl"
          >
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
