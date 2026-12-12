// @refresh reset

import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { GoogleTagManager } from "@next/third-parties/google";
import Script from "next/script";
import { GTM_ID, SEO, WEB_URL } from "@/data/constants";
import AppProviders from "./providers";

const fontDisplay = Montserrat({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["700", "600", "500", "400", "300", "100", "200", "800", "900"],
});

const fontSans = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["700", "600", "500", "400", "300", "100", "200", "800", "900"],
});
export const metadata: Metadata = {
  metadataBase: new URL(WEB_URL),
  ...SEO.metadata,
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",

  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#282622" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head></head>
      <GoogleTagManager gtmId={GTM_ID} />
      <body
        className={`${fontSans.variable} ${fontDisplay.variable} tabular-nums font-sans`}
        cz-shortcut-listen="true"
      >
        <AppProviders>{children}</AppProviders>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
        <Script
          src="https://apis.google.com/js/api.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
