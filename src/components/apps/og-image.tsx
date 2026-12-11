import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WEB_URL } from "@/data/constants";
import { getDynamicAppBySlug } from "@/lib/dynamic-data";
import { PLATFORMS } from "@/lib/platforms";

const SIZE = { width: 1200, height: 630 };
const FONT_DIR = join(process.cwd(), "src/assets/fonts");

// Montserrat, the site font, read once per server instance.
let fonts: Promise<{ regular: Buffer; bold: Buffer }> | null = null;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(FONT_DIR, "montserrat-latin-400-normal.woff")),
    readFile(join(FONT_DIR, "montserrat-latin-700-normal.woff")),
  ]).then(([regular, bold]) => ({ regular, bold }));
  return fonts;
}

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

const ICON = 114;
const ICON_RADIUS = 25;

/** 1200x630 share card for an app or game page: icon, name, platforms and description. */
export async function itemOgImage(slug: string) {
  const [item, { regular, bold }] = await Promise.all([
    getDynamicAppBySlug(slug),
    loadFonts(),
  ]);
  const icon = item ? await imageDataUrl(item.icon) : null;
  const title = item?.title ?? "Vecvel";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 84px",
        fontFamily: "Montserrat",
        color: "#f5f5f5",
        backgroundColor: "#141414",
        backgroundImage:
          "radial-gradient(circle at 100% 0%, #3a3a3a 0%, #141414 60%)",
      }}
    >
      {icon ? (
        // biome-ignore lint/performance/noImgElement: rendered to an image, not a page
        <img
          src={icon}
          alt=""
          width={ICON}
          height={ICON}
          style={{ borderRadius: ICON_RADIUS, marginBottom: 31 }}
        />
      ) : (
        <div
          style={{
            width: ICON,
            height: ICON,
            borderRadius: ICON_RADIUS,
            marginBottom: 31,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#2a2a2a",
            fontSize: 60,
            fontWeight: 700,
          }}
        >
          {title.charAt(0).toUpperCase()}
        </div>
      )}

      <div
        style={{
          display: "flex",
          fontSize: 89,
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: -1.8,
          marginBottom: 23,
        }}
      >
        {shorten(title, 24)}
      </div>

      {item && item.platforms.length > 0 ? (
        <div style={{ display: "flex", gap: 12, marginBottom: 31 }}>
          {item.platforms.map((key) => (
            <div
              key={key}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 12,
                backgroundColor: "#262626",
                fontSize: 28,
              }}
            >
              {PLATFORMS[key].label}
            </div>
          ))}
        </div>
      ) : null}

      {item ? (
        <div
          style={{
            display: "flex",
            maxWidth: 960,
            fontSize: 35,
            lineHeight: 1.4,
            color: "#b5b5b5",
          }}
        >
          {shorten(item.description, 190)}
        </div>
      ) : null}
    </div>,
    {
      ...SIZE,
      fonts: [
        { name: "Montserrat", data: regular, weight: 400, style: "normal" },
        { name: "Montserrat", data: bold, weight: 700, style: "normal" },
      ],
      // The URL carries the app's last edit time, so a card never changes at
      // its URL and Vercel's edge can keep it.
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
      },
    },
  );
}
