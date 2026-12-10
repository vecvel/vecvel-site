import { ImageResponse } from "next/og";
import { WEB_URL } from "@/data/constants";
import { getDynamicAppBySlug } from "@/lib/dynamic-data";
import { PLATFORMS } from "@/lib/platforms";
import type { AppCategory } from "@/types/apps";

const SIZE = { width: 1200, height: 630 };
const KIND: Record<AppCategory, string> = { app: "App", game: "Game" };

// The image renderer only reads PNG, JPEG and GIF, so anything else (or a
// failed fetch) falls back to the app's initial instead of breaking the card.
async function imageDataUrl(src: string): Promise<string | null> {
  try {
    const url = src.startsWith("http") ? src : `${WEB_URL}${src}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const type = res.headers.get("content-type")?.split(";")[0].trim() ?? "";
    if (!["image/png", "image/jpeg", "image/gif"].includes(type)) return null;
    const data = Buffer.from(await res.arrayBuffer()).toString("base64");
    return `data:${type};base64,${data}`;
  } catch {
    return null;
  }
}

function shorten(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** 1200x630 share card for an app or game page: icon, name, description and platforms. */
export async function itemOgImage(slug: string) {
  const item = await getDynamicAppBySlug(slug);
  const icon = item ? await imageDataUrl(item.icon) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        color: "#f5f5f5",
        backgroundColor: "#141414",
        backgroundImage:
          "radial-gradient(circle at 100% 0%, #3a3a3a 0%, #141414 60%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
        {icon ? (
          // biome-ignore lint/performance/noImgElement: rendered to an image, not a page
          <img
            src={icon}
            alt=""
            width={184}
            height={184}
            style={{ borderRadius: 40 }}
          />
        ) : (
          <div
            style={{
              width: 184,
              height: 184,
              borderRadius: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#2a2a2a",
              fontSize: 96,
              fontWeight: 700,
            }}
          >
            {(item?.title ?? "V").charAt(0).toUpperCase()}
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            maxWidth: 820,
          }}
        >
          <div style={{ display: "flex", fontSize: 28, color: "#a3a3a3" }}>
            {item ? KIND[item.category] : "Vecvel"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
            }}
          >
            {shorten(item?.title ?? "Vecvel", 28)}
          </div>
          {item ? (
            <div
              style={{
                display: "flex",
                fontSize: 32,
                lineHeight: 1.35,
                color: "#b5b5b5",
              }}
            >
              {shorten(item.description, 150)}
            </div>
          ) : null}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          {(item?.platforms ?? []).map((key) => (
            <div
              key={key}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: 12,
                backgroundColor: "#262626",
                fontSize: 26,
              }}
            >
              {PLATFORMS[key].label}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 28,
            color: "#a3a3a3",
          }}
        >
          <svg
            width={44}
            height={44}
            viewBox="0 0 1022 1022"
            role="img"
            aria-label="Vecvel"
          >
            <circle cx="511" cy="511" r="511" fill="#000" />
            <polygon
              points="245,693 462,283 528,404 574,323 775,693"
              fill="#fff"
            />
          </svg>
          vecvel.com
        </div>
      </div>
    </div>,
    {
      ...SIZE,
      // The URL carries the app's last edit time, so a card never changes at
      // its URL and Vercel's edge can keep it.
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
      },
    },
  );
}
