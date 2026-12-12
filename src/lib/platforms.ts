import type { IconType } from "react-icons";
import {
  FaAndroid,
  FaApple,
  FaGlobe,
  FaLinux,
  FaWindows,
} from "react-icons/fa";
import { MdLaptopMac } from "react-icons/md";

export const PLATFORM_KEYS = [
  "android",
  "ios",
  "macos",
  "windows",
  "linux",
  "web",
] as const;

export type PlatformKey = (typeof PLATFORM_KEYS)[number];

export interface PlatformInfo {
  key: PlatformKey;
  label: string;
  icon: IconType;
  /** Where the main link points, shown on the install button. */
  storeLabel: string;
  /** Button text when the app is live. */
  actionLabel: string;
  /** Store badge: small first line and large second line, e.g. "Get it on" / "Google Play". */
  badge: { caption: string; title: string };
  /** Store badge when the link is a beta, e.g. "Join the beta on" / "TestFlight". */
  betaBadge: { caption: string; title: string };
  /** Brand colour behind the platform's card tone (lib/tone.ts); null for neutral. */
  tone: string | null;
}

export const PLATFORMS: Record<PlatformKey, PlatformInfo> = {
  android: {
    key: "android",
    label: "Android",
    icon: FaAndroid,
    storeLabel: "Google Play",
    actionLabel: "Get on Google Play",
    badge: { caption: "Get it on", title: "Google Play" },
    betaBadge: { caption: "Join the beta on", title: "Google Play" },
    tone: "#3ddc84",
  },
  ios: {
    key: "ios",
    label: "iOS",
    icon: FaApple,
    storeLabel: "App Store",
    actionLabel: "Get on App Store",
    badge: { caption: "Download on the", title: "App Store" },
    betaBadge: { caption: "Join the beta on", title: "TestFlight" },
    tone: "#5856d6",
  },
  macos: {
    key: "macos",
    label: "macOS",
    icon: MdLaptopMac,
    storeLabel: "Download",
    actionLabel: "Download for Mac",
    badge: { caption: "Download for", title: "macOS" },
    betaBadge: { caption: "Join the beta for", title: "macOS" },
    tone: null,
  },
  windows: {
    key: "windows",
    label: "Windows",
    icon: FaWindows,
    storeLabel: "Download",
    actionLabel: "Download for Windows",
    badge: { caption: "Download for", title: "Windows" },
    betaBadge: { caption: "Join the beta for", title: "Windows" },
    tone: "#0078d4",
  },
  linux: {
    key: "linux",
    label: "Linux",
    icon: FaLinux,
    storeLabel: "Download",
    actionLabel: "Download for Linux",
    badge: { caption: "Download for", title: "Linux" },
    betaBadge: { caption: "Join the beta for", title: "Linux" },
    tone: "#fcc624",
  },
  web: {
    key: "web",
    label: "Web",
    icon: FaGlobe,
    storeLabel: "Browser",
    actionLabel: "Open in browser",
    badge: { caption: "Open in your", title: "Browser" },
    betaBadge: { caption: "Try the beta in your", title: "Browser" },
    tone: "#14b8a6",
  },
};

export const PLATFORM_LIST: PlatformInfo[] = PLATFORM_KEYS.map(
  (key) => PLATFORMS[key],
);

/** Desktop is a filter group, not a platform of its own. */
export const DESKTOP_KEYS: PlatformKey[] = ["macos", "windows", "linux"];

export function isPlatformKey(value: unknown): value is PlatformKey {
  return (
    typeof value === "string" &&
    (PLATFORM_KEYS as readonly string[]).includes(value)
  );
}

/** Per-platform release info stored on each app. */
export interface PlatformAvailability {
  /** Store page or download link. Empty means "coming soon". */
  url?: string;
  /** Opt-in link for beta testers (Play testing, TestFlight). */
  testerUrl?: string;
  /** Group users must join before the tester link works (Google Groups). */
  testingGroupUrl?: string;
}

export type Availability = Partial<Record<PlatformKey, PlatformAvailability>>;

/** Supported platforms in the standard order. */
export function platformsOf(availability: Availability | null | undefined) {
  if (!availability) return [] as PlatformKey[];
  return PLATFORM_KEYS.filter((key) => availability[key] !== undefined);
}

export function formatPlatformList(keys: PlatformKey[]) {
  const labels = keys.map((key) => PLATFORMS[key].label);
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

/** Clean the availability object sent from the admin form. */
export function sanitizeAvailability(input: unknown): Availability {
  const out: Availability = {};
  if (!input || typeof input !== "object") return out;
  for (const key of PLATFORM_KEYS) {
    const raw = (input as Record<string, unknown>)[key];
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Record<string, unknown>;
    const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    out[key] = {
      url: clean(entry.url),
      testerUrl: clean(entry.testerUrl),
      testingGroupUrl: clean(entry.testingGroupUrl),
    };
  }
  return out;
}

/** GitHub links shown under "Available on". Empty means "Not available". */
export interface GithubLinks {
  /** Repository with the source code. */
  sourceUrl?: string;
  /** Releases page or a direct download. */
  releasesUrl?: string;
}

export function sanitizeGithub(input: unknown): GithubLinks {
  if (!input || typeof input !== "object") return {};
  const raw = input as Record<string, unknown>;
  const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    sourceUrl: clean(raw.sourceUrl),
    releasesUrl: clean(raw.releasesUrl),
  };
}
