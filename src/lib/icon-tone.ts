import "server-only";

import sharp from "sharp";
import { WEB_URL } from "@/data/constants";
import { rgbToHex, rgbToHsl } from "@/lib/tone";

const BINS = 18;

/**
 * The main colour of an app icon as #rrggbb, "none" when the icon has no real
 * colour (black, white, grays), or null when it could not be read.
 * Near-white, near-black and gray pixels are ignored, so a small coloured mark
 * on a dark icon still counts; the strongest hue group wins.
 */
export async function readIconTone(src: string): Promise<string | null> {
  try {
    const url = src.startsWith("http") ? src : `${WEB_URL}${src}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const input = Buffer.from(await res.arrayBuffer());
    const { data, info } = await sharp(input)
      .resize(48, 48, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const bins = Array.from({ length: BINS }, () => [0, 0, 0, 0]);
    let opaque = 0;
    let coloured = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      if (a < 128) continue;
      opaque += 1;
      const [h, s, l] = rgbToHsl([r, g, b]);
      if (s < 0.25 || l < 0.15 || l > 0.92) continue;
      coloured += 1;
      const weight = s * (1 - Math.abs(l - 0.5));
      const bin = bins[Math.floor(h * BINS) % BINS];
      bin[0] += weight;
      bin[1] += r * weight;
      bin[2] += g * weight;
      bin[3] += b * weight;
    }
    if (opaque === 0 || coloured / opaque < 0.01) return "none";
    const [w, r, g, b] = bins.reduce((best, bin) =>
      bin[0] > best[0] ? bin : best,
    );
    return rgbToHex([r / w, g / w, b / w]);
  } catch {
    return null;
  }
}
