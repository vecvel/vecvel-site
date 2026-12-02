"use client";

import { SerwistProvider } from "@serwist/turbopack/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/common/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_NAME_LOWERCASE } from "@/data/constants";

const queryClient = new QueryClient();

export default function AppProviders({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const swUrl = "/serwist/sw.js";

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        defaultTheme="system"
        enableSystem
        storageKey={`${APP_NAME_LOWERCASE}-theme`}
      >
        <SerwistProvider swUrl={swUrl}>
          <TooltipProvider>
            {children}
            <Toaster className="font-sans!" />
          </TooltipProvider>
        </SerwistProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
