import type { MetadataRoute } from "next";
import { APP_DESCRIPTION, APP_NAME, APP_TITLE, SEO } from "@/data/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_TITLE,
    short_name: APP_NAME,
    description: SEO.metadata.description || APP_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    categories: ["productivity", "utilities", "developer", "software"],
    lang: "en-US",
    dir: "ltr",
    background_color: "#fcfbf8",
    theme_color: "#f8f6f2",
    icons: [
      {
        src: "/logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    screenshots: [
      {
        src: "/og.webp",
        sizes: "1200x630",
        type: "image/webp",
      },
    ],
    related_applications: [],
    prefer_related_applications: false,
    scope: "/",
    id: "/",
  };
}
