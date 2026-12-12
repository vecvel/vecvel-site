"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineCheck,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlineInformationCircle,
  HiOutlineLink,
  HiOutlineShieldCheck,
  HiOutlineStar,
} from "react-icons/hi2";
import { toast } from "sonner";
import {
  type Availability,
  type GithubLinks,
  PLATFORM_LIST,
  type PlatformAvailability,
  type PlatformKey,
  platformsOf,
  sanitizeAvailability,
  sanitizeGithub,
} from "@/lib/platforms";
import { cn } from "@/lib/utils";

const URL_HINTS: Record<PlatformKey, string> = {
  android: "https://play.google.com/store/apps/details?id=com.vecvel.app",
  ios: "https://apps.apple.com/app/id...",
  macos: "https://github.com/vecvel/app/releases/download/.../App.dmg",
  windows: "https://github.com/vecvel/app/releases/download/.../Setup.exe",
  linux: "https://github.com/vecvel/app/releases/download/.../App.AppImage",
  web: "https://app.vecvel.com",
};

import { ImageUploadField } from "@/components/admin/image-upload-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

export interface AppFormData {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  availability: Availability;
  github: GithubLinks;
  /** #rrggbb picked in the admin, or "" to use the colour read from the icon. */
  toneOverride: string;
  /** What the server read from the icon: #rrggbb, "none", or "" before the first read. */
  detectedTone?: string;
  category: "app" | "game";
  version: string;
  versionMode: "beta" | "public";
  icon: string;
  buttonText: string;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  privacyPolicy: string;
  termsOfService: string;
  supportEmail: string;
  operatingSystem?: string;
  applicationCategory?: string;
}

const DEFAULT_FORM: AppFormData = {
  slug: "",
  title: "",
  description: "",
  longDescription: "",
  availability: { android: {}, ios: {} },
  github: {},
  toneOverride: "",
  detectedTone: "",
  category: "app",
  version: "1.0.0",
  versionMode: "public",
  icon: "/placeholder.svg",
  buttonText: "Install",
  sortOrder: 0,
  isActive: true,
  isFeatured: true,
  privacyPolicy: "",
  termsOfService: "",
  supportEmail: "",
  operatingSystem: "",
  applicationCategory: "",
};

interface AppFormProps {
  mode: "create" | "edit";
  appId?: string;
  initialData?: Partial<AppFormData>;
}

export function AppForm({ mode, appId, initialData }: AppFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<AppFormData>({
    ...DEFAULT_FORM,
    ...initialData,
  });
  const effectiveTone =
    formData.toneOverride ||
    (/^#[0-9a-f]{6}$/i.test(formData.detectedTone || "")
      ? formData.detectedTone
      : "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handlePlatformToggle(key: PlatformKey) {
    const next = { ...formData.availability };
    if (next[key]) {
      delete next[key];
      if (platformsOf(next).length === 0) {
        toast.error("At least one platform must remain selected.");
        return;
      }
    } else {
      next[key] = {};
    }
    setFormData((prev) => ({ ...prev, availability: next }));
  }

  function setPlatformField(
    key: PlatformKey,
    field: keyof PlatformAvailability,
    value: string,
  ) {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [key]: { ...prev.availability[key], [field]: value },
      },
    }));
  }

  function handleAutoSlug() {
    if (!formData.title) return;
    const generated = formData.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setFormData((prev) => ({ ...prev, slug: generated }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url =
        mode === "edit" && appId
          ? `/api/admin/apps/${appId}`
          : "/api/admin/apps";
      const method = mode === "edit" ? "PUT" : "POST";

      const payload = {
        ...formData,
        availability: sanitizeAvailability(formData.availability),
        github: sanitizeGithub(formData.github),
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success(
          mode === "edit"
            ? "App/game updated successfully"
            : "App/game created successfully",
        );
        router.push(`${ADMIN_BASE_PATH}/apps`);
        router.refresh();
      } else {
        const err = await response.json();
        toast.error(err.message || "Failed to save app/game");
      }
    } catch {
      toast.error("An unexpected network error occurred");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <Link
            href={`${ADMIN_BASE_PATH}/apps`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-2 transition-colors"
          >
            <HiOutlineArrowLeft className="h-4 w-4" />
            <span>Back to Apps & Games Catalog</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {mode === "edit"
              ? `Edit "${formData.title || "App/Game"}"`
              : "Add New App or Game"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "edit"
              ? "Update catalog details, multi-platform store URLs, featured placement, and legal copy."
              : "Create a single unified app or game available simultaneously across multiple platforms."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`${ADMIN_BASE_PATH}/apps`}
            className="px-4 py-2 text-sm font-medium border border-border rounded hover:bg-accent transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-xs"
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <HiOutlineCheck className="h-4 w-4" />
                <span>
                  {mode === "edit" ? "Save Changes" : "Create App/Game"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Basic Information
              </h2>
              <p className="text-xs text-muted-foreground">
                Title, slug, and core categorization
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Salescheck"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Clean Slug *
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoSlug}
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Generate from title
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. salescheck"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, ""),
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Public page:{" "}
                  {formData.category === "game" ? "/games" : "/apps"}/
                  {formData.slug || "slug"}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Category *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, category: "app" })
                    }
                    className={cn(
                      "px-3 py-2 text-xs font-semibold rounded border transition-all text-center",
                      formData.category === "app"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Application (App)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, category: "game" })
                    }
                    className={cn(
                      "px-3 py-2 text-xs font-semibold rounded border transition-all text-center",
                      formData.category === "game"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Game
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Short Description *
              </label>
              <textarea
                required
                rows={2}
                placeholder="Brief summary displayed on catalog cards and previews..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Long / Detailed Description
              </label>
              <RichTextEditor
                value={formData.longDescription}
                onChange={(val) =>
                  setFormData({ ...formData, longDescription: val })
                }
                placeholder="Full formatted overview, key features, who it's for, changelog..."
                minHeight={260}
              />
            </div>
          </div>

          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Availability
              </h2>
              <p className="text-xs text-muted-foreground">
                Turn on every platform this app supports. A platform with no
                link shows as "Coming soon" on the public page; the others show
                as "Not available".
              </p>
            </div>

            <div className="space-y-3">
              {PLATFORM_LIST.map(({ key, label, icon: Icon, storeLabel }) => {
                const entry = formData.availability[key];
                const active = entry !== undefined;
                return (
                  <div
                    key={key}
                    className={cn(
                      "rounded border p-4 space-y-3",
                      active ? "border-primary/40" : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handlePlatformToggle(key)}
                      aria-pressed={active}
                      className="flex w-full items-center gap-3 text-left"
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-xs border",
                          active
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-muted-foreground/40",
                        )}
                      >
                        {active && (
                          <HiOutlineCheck className="h-3.5 w-3.5 stroke-[3]" />
                        )}
                      </span>
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{label}</span>
                      {active && !entry.url && (
                        <span className="ml-auto text-[11px] text-muted-foreground">
                          Coming soon
                        </span>
                      )}
                    </button>

                    {active && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-8">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`url-${key}`}
                            className="block text-xs font-semibold text-foreground mb-1"
                          >
                            {key === "web" ? "Live URL" : `${storeLabel} link`}
                          </label>
                          <input
                            id={`url-${key}`}
                            type="url"
                            placeholder={URL_HINTS[key]}
                            value={entry.url || ""}
                            onChange={(e) =>
                              setPlatformField(key, "url", e.target.value)
                            }
                            className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                          />
                        </div>
                        {key !== "web" && (
                          <div>
                            <label
                              htmlFor={`tester-${key}`}
                              className="block text-xs font-semibold text-muted-foreground mb-1"
                            >
                              Beta tester link (optional)
                            </label>
                            <input
                              id={`tester-${key}`}
                              type="url"
                              placeholder={
                                key === "ios"
                                  ? "https://testflight.apple.com/join/..."
                                  : "https://..."
                              }
                              value={entry.testerUrl || ""}
                              onChange={(e) =>
                                setPlatformField(
                                  key,
                                  "testerUrl",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                            />
                          </div>
                        )}
                        {key === "android" && (
                          <div>
                            <label
                              htmlFor={`group-${key}`}
                              className="block text-xs font-semibold text-muted-foreground mb-1"
                            >
                              Testers group link (optional)
                            </label>
                            <input
                              id={`group-${key}`}
                              type="url"
                              placeholder="https://groups.google.com/g/..."
                              value={entry.testingGroupUrl || ""}
                              onChange={(e) =>
                                setPlatformField(
                                  key,
                                  "testingGroupUrl",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <p className="text-[11px] text-muted-foreground">
                Beta links are shown instead of the store link while the release
                stage is set to Beta.
              </p>
            </div>
          </div>

          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">GitHub</h2>
              <p className="text-xs text-muted-foreground">
                Shown under "Available on". Leave a field empty to show "Not
                available".
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="github-source"
                  className="block text-xs font-semibold text-foreground mb-1"
                >
                  Source code link
                </label>
                <input
                  id="github-source"
                  type="url"
                  placeholder="https://github.com/vecvel/app"
                  value={formData.github.sourceUrl || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      github: { ...formData.github, sourceUrl: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                />
              </div>
              <div>
                <label
                  htmlFor="github-releases"
                  className="block text-xs font-semibold text-foreground mb-1"
                >
                  Releases download link
                </label>
                <input
                  id="github-releases"
                  type="url"
                  placeholder="https://github.com/vecvel/app/releases/latest"
                  value={formData.github.releasesUrl || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      github: {
                        ...formData.github,
                        releasesUrl: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                />
              </div>
            </div>
          </div>

          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-4">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Card colour
              </h2>
              <p className="text-xs text-muted-foreground">
                The catalog card takes its colour from the icon automatically.
                Pick a colour only if you want a different one.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span
                aria-hidden
                className="h-9 w-9 shrink-0 rounded-sm border border-border"
                style={{ background: effectiveTone || "transparent" }}
              />
              <p className="min-w-0 flex-1 text-sm text-muted-foreground">
                {formData.toneOverride
                  ? `Custom colour ${formData.toneOverride}`
                  : /^#[0-9a-f]{6}$/i.test(formData.detectedTone || "")
                    ? `From the icon: ${formData.detectedTone}`
                    : formData.detectedTone === "none"
                      ? "The icon has no colour, so the card is neutral gray."
                      : "Read from the icon after you save."}
              </p>
              <label
                htmlFor="tone-override"
                className="text-xs font-semibold text-foreground"
              >
                Pick colour
              </label>
              <input
                id="tone-override"
                type="color"
                value={effectiveTone || "#888888"}
                onChange={(e) =>
                  setFormData({ ...formData, toneOverride: e.target.value })
                }
                className="h-9 w-12 cursor-pointer rounded-sm border border-input bg-background p-0.5"
              />
              {formData.toneOverride ? (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, toneOverride: "" })}
                  className="text-xs font-semibold text-primary"
                >
                  Use icon colour
                </button>
              ) : null}
            </div>
          </div>

          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Legal & Support Documentation
              </h2>
              <p className="text-xs text-muted-foreground">
                App-specific policy and support information automatically served
                on dynamic legal routes.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Support Email
              </label>
              <div className="relative">
                <HiOutlineEnvelope className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="e.g. support@vecvel.com"
                  value={formData.supportEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, supportEmail: e.target.value })
                  }
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Custom Privacy Policy
                </label>
                <span className="text-[11px] text-muted-foreground">
                  Overrides generic site privacy policy
                </span>
              </div>
              <textarea
                rows={5}
                placeholder="Enter custom privacy policy text or leave blank to inherit site default..."
                value={formData.privacyPolicy}
                onChange={(e) =>
                  setFormData({ ...formData, privacyPolicy: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Custom Terms of Service
                </label>
                <span className="text-[11px] text-muted-foreground">
                  Overrides generic site terms of service
                </span>
              </div>
              <textarea
                rows={5}
                placeholder="Enter custom terms of service text or leave blank to inherit site default..."
                value={formData.termsOfService}
                onChange={(e) =>
                  setFormData({ ...formData, termsOfService: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Promotion & Status
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure visibility and homepage feature spot
              </p>
            </div>

            <div
              className={cn(
                "p-3.5 rounded border space-y-2 transition-colors",
                formData.isFeatured
                  ? "border-green-500/25 bg-green-500/5"
                  : "border-border bg-background",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HiOutlineStar
                    className={cn(
                      "h-5 w-5 transition-colors",
                      formData.isFeatured
                        ? "text-green-500 fill-green-500/20"
                        : "text-muted-foreground",
                    )}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Featured on Home
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      isFeatured: !formData.isFeatured,
                    })
                  }
                  className={cn(
                    "relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none focus:outline-none",
                    formData.isFeatured
                      ? "bg-green-500"
                      : "bg-muted-foreground/30",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out",
                      formData.isFeatured ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                When enabled, this app or game will be displayed in the{" "}
                <strong className="text-foreground">
                  "Featured Apps & Games"
                </strong>{" "}
                section on the website homepage.
              </p>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded border border-border bg-background">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-foreground">
                  Published / Live
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Controls public visibility across all platforms
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormData({ ...formData, isActive: !formData.isActive })
                }
                className={cn(
                  "relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                  formData.isActive ? "bg-green-500" : "bg-muted-foreground/30",
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out",
                    formData.isActive ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Catalog Sort Order
              </label>
              <input
                type="number"
                value={formData.sortOrder}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    sortOrder: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Lower numbers appear first in lists and homepage (0, 1, 2...).
              </p>
            </div>
          </div>

          <div className="rounded border border-border bg-card p-6 shadow-xs space-y-5">
            <div className="border-b border-border/50 pb-3">
              <h2 className="text-base font-bold text-foreground">
                Icon & Metadata
              </h2>
              <p className="text-xs text-muted-foreground">
                Appearance and release attributes
              </p>
            </div>

            <ImageUploadField
              label="Icon Image"
              required
              value={formData.icon}
              onChange={(url) => setFormData({ ...formData, icon: url })}
              placeholder="/placeholder.svg or https://... or upload"
              helperText="Upload your app icon (Google Drive/Storage) or paste a direct image URL."
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Version
                </label>
                <input
                  type="text"
                  placeholder="1.0.0"
                  value={formData.version}
                  onChange={(e) =>
                    setFormData({ ...formData, version: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground outline-none focus:outline-none focus:ring-0 focus:border-input transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Release Mode
                </label>
                <select
                  value={formData.versionMode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      versionMode: e.target.value as "public" | "beta",
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground outline-none focus:outline-none focus:ring-0 focus:border-input transition-all"
                >
                  <option value="public">Public</option>
                  <option value="beta">Beta</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Button Text
              </label>
              <input
                type="text"
                placeholder="Install / Get / Play"
                value={formData.buttonText}
                onChange={(e) =>
                  setFormData({ ...formData, buttonText: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Operating System
              </label>
              <input
                type="text"
                placeholder="e.g. Android 8.0+, iOS 15.0+, All Browsers"
                value={formData.operatingSystem || ""}
                onChange={(e) =>
                  setFormData({ ...formData, operatingSystem: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Application Category
              </label>
              <input
                type="text"
                placeholder="e.g. BusinessApplication, Game, Utility"
                value={formData.applicationCategory || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    applicationCategory: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
            </div>
          </div>

          <div className="rounded border border-border bg-card p-4 shadow-xs flex items-center justify-between gap-3">
            <Link
              href={`${ADMIN_BASE_PATH}/apps`}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <HiOutlineCheck className="h-3.5 w-3.5" />
                  <span>{mode === "edit" ? "Save Changes" : "Create"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
