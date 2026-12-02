import type { Metadata } from "next";

export const APP_NAME = "Vecvel";
export const APP_NAME_LOWERCASE = APP_NAME.toLowerCase();
export const APP_TAGLINE = `Privacy. Simple.`;
export const APP_SUB_TAGLINE = `We build to help you manage, track, learn, improve your lifestyle, boost your productivity, and have fun.`;
export const APP_DESCRIPTION = `${APP_NAME} is a growing collection of clean, secure, and privacy-focused apps and games for Web, Android, iOS, and Desktop. Built to help you manage, track, learn, create, generate, improve your lifestyle, increase your productivity, or play games.`;

export const APP_TITLE = `${APP_NAME}`;
export const SITE_NAME = `${APP_NAME}`;
export const SOCIAL_HANDLE = `@${APP_NAME_LOWERCASE}`;
export const HANDLE_SUFFIX = "hq";

export const WEB_PROTOCOL = "https";
export const WEB_DOMAIN = `${APP_NAME_LOWERCASE}.com`;
export const WEB_URL = `${WEB_PROTOCOL}://${WEB_DOMAIN}`;

export const SUPPORT_EMAIL = `support@${APP_NAME_LOWERCASE}.com`;

export const BASE_URL =
  process.env.NODE_ENV === "production"
    ? process.env.BASE_URL || WEB_URL
    : "http://localhost:3000";
export const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? `${WEB_URL}/api`
    : "http://localhost:8000";

export const GTM_ID = "GTM-TGRPMVNV";

export const placeholderImage = "/placeholder.svg";

export const rgbDataURL = (r: number, g: number, b: number) => {
  const keyStr =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  const triplet = (e1: number, e2: number, e3: number) =>
    keyStr.charAt(e1 >> 2) +
    keyStr.charAt(((e1 & 3) << 4) | (e2 >> 4)) +
    keyStr.charAt(((e3 & 15) << 2) | (e3 >> 6)) +
    keyStr.charAt(e3 & 63);
  return `data:image/gif;base64,R0lGODlhAQABAPAA${
    triplet(0, r, g) + triplet(b, 255, 255)
  }/yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==`;
};

export const SEO: {
  routes: string[];
  metadata: Metadata;
} = {
  routes: ["/", "/apps", "/contact", "/privacy", "/terms", "/about"],
  metadata: {
    icons: {
      icon: "/logo.png",
      apple: "/apple-icon.png",
      shortcut: "/favicon.ico",
    },

    applicationName: APP_NAME,
    authors: [{ name: APP_NAME, url: WEB_URL }],
    title: APP_TITLE,
    description: APP_DESCRIPTION,

    keywords: [
      "vecvel",
      "privacy",
      "privacy-focused apps",
      "android apps",
      "ios apps",
      "desktop apps",
      "web apps",
      "windows apps",
      "macos apps",
      "linux apps",
      "apps & games",
      "online games",
      "private games",
      "lifestyle apps",
      "productivity apps",
      "easy to use",
      "salescheck",
      "resorec",
      "ovwo",
      "all in one",
      "compressor",
      "calculator",
      "unit converter",
      "password generator",
      "qr code generator",
      "pdf convertor",
      "pdf merge",
      "remove bg",
      "pdf editor",
      "word counter",
      "text analyzer",
      "productivity",
      "vecvelhq",
      "education",
      "healthcare",
    ],

    openGraph: {
      type: "website",
      locale: "en_US",
      url: BASE_URL,
      siteName: SITE_NAME,
      title: APP_TITLE,
      description: APP_DESCRIPTION,
      images: [
        {
          url: `${BASE_URL}/og.webp`,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      site: SOCIAL_HANDLE,
      creator: SOCIAL_HANDLE,
      title: APP_TITLE,
      description: APP_DESCRIPTION,
      images: [
        {
          url: `${BASE_URL}/og.webp`,
          alt: SITE_NAME,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
    },
  },
};
