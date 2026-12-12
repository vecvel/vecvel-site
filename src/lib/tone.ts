// Tonal card colours from one base colour: a pale tint running to a slightly
// deeper tint of the same hue, with text in a deep shade of it. Ink and
// caption are darkened (or lightened in dark mode) until they pass contrast
// on the deeper end of the gradient: 7:1 for ink, 4.5:1 for captions.

export interface ToneSet {
  top: string;
  bottom: string;
  ink: string;
  sub: string;
}

type Rgb = [number, number, number];

export const isHexColour = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

export function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/** h in 0..1, s and l in 0..1 */
export function rgbToHsl([r, g, b]: Rgb): [number, number, number] {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [channel(h + 1 / 3) * 255, channel(h) * 255, channel(h - 1 / 3) * 255];
}

function luminance([r, g, b]: Rgb) {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: Rgb, b: Rgb) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const hsl = (h: number, s: number, l: number) => hslToRgb(h, s, l);

/** Light and dark tone sets for a card. No colour gives a neutral gray card. */
export function deriveTones(base: string | null): {
  light: ToneSet;
  dark: ToneSet;
} {
  const [h, s] = base && isHexColour(base) ? rgbToHsl(hexToRgb(base)) : [0, 0];

  // Light: pale tint to about 10% deeper, muted.
  const tint = Math.min(s, 0.55) * 0.75;
  const inkSat = s === 0 ? 0 : Math.min(Math.max(s, 0.35), 0.75);
  const top = hsl(h, tint, 0.93);
  const bottom = hsl(h, tint, 0.86);
  let inkL = 0.26;
  while (contrast(hsl(h, inkSat, inkL), bottom) < 7 && inkL > 0.12)
    inkL -= 0.01;
  let subL = 0.36;
  while (contrast(hsl(h, inkSat * 0.85, subL), bottom) < 4.6 && subL > 0.15)
    subL -= 0.01;

  // Dark: a dim tint of the hue with soft, light ink.
  const dimSat = Math.min(s, 0.5) * 0.45;
  const dTop = hsl(h, dimSat, 0.17);
  const dBottom = hsl(h, dimSat, 0.12);
  const dInkSat = s === 0 ? 0 : 0.55;
  const dSubSat = s === 0 ? 0 : 0.35;
  let dInkL = 0.82;
  while (contrast(hsl(h, dInkSat, dInkL), dBottom) < 7 && dInkL < 0.95)
    dInkL += 0.01;
  let dSubL = 0.7;
  while (contrast(hsl(h, dSubSat, dSubL), dBottom) < 4.6 && dSubL < 0.9)
    dSubL += 0.01;

  return {
    light: {
      top: rgbToHex(top),
      bottom: rgbToHex(bottom),
      ink: rgbToHex(hsl(h, inkSat, inkL)),
      sub: rgbToHex(hsl(h, inkSat * 0.85, subL)),
    },
    dark: {
      top: rgbToHex(dTop),
      bottom: rgbToHex(dBottom),
      ink: rgbToHex(hsl(h, dInkSat, dInkL)),
      sub: rgbToHex(hsl(h, dSubSat, dSubL)),
    },
  };
}

/** CSS variables for a .tone-card (see globals.css), light and dark. */
export function toneStyle(base: string | null): Record<string, string> {
  const { light, dark } = deriveTones(base);
  return {
    "--tone-top-l": light.top,
    "--tone-bottom-l": light.bottom,
    "--tone-ink-l": light.ink,
    "--tone-sub-l": light.sub,
    "--tone-top-d": dark.top,
    "--tone-bottom-d": dark.bottom,
    "--tone-ink-d": dark.ink,
    "--tone-sub-d": dark.sub,
  };
}
