"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!isMounted) {
      setIsMounted(true);
    }
  }, [isMounted]);

  if (!isMounted) {
    return (
      <div className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-background animate-in fade-in duration-500">
        <div className="relative mb-6 animate-pulse">
          <Image
            src="/logo-transparent.png"
            alt={`${APP_NAME} Logo`}
            width={80}
            height={80}
            priority
            fetchPriority="high"
            loading="eager"
            className="dark:invert"
          />
        </div>
        <div className="scale-150 mb-8 opacity-50">
          <TextLogo />
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="animate-in fade-in duration-700 min-h-dvh h-full flex w-full">
        <AppSidebar counts={counts} />
        <div className="flex flex-col min-w-0 min-h-0 w-full ">
          <header className="h-[calc(3.5rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] z-50 sticky top-0 flex w-full items-center gap-4 justify-between border-b px-4 bg-card/80 backdrop-blur-md">
            <div className="md:hidden flex items-center gap-2 ">
              <TextLogo />
            </div>

            <div className="ml-auto flex items-center gap-4">
              <SidebarTrigger className="md:hidden h-4 w-4 text-muted-foreground" />
            </div>
          </header>
          <main className="flex-1  p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
