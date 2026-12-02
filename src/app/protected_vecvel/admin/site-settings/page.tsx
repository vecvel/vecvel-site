"use client";

import { useEffect, useState } from "react";
import {
  HiOutlineArrowUpTray,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineCircleStack,
  HiOutlineCog6Tooth,
  HiOutlineDevicePhoneMobile,
  HiOutlineEnvelope,
  HiOutlineExclamationTriangle,
  HiOutlineGlobeAlt,
  HiOutlineHome,
  HiOutlineMegaphone,
  HiOutlineQuestionMarkCircle,
  HiOutlineShare,
  HiOutlineXMark,
} from "react-icons/hi2";
import { toast } from "sonner";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { PLATFORM_LIST } from "@/lib/platforms";

interface SettingField {
  key: string;
  label: string;
  description?: string;
  type?: "text" | "textarea" | "boolean" | "password";
  category:
    | "branding"
    | "home"
    | "contact"
    | "platforms"
    | "links"
    | "social"
    | "announcement";
}

const SETTING_FIELDS: SettingField[] = [
  // Branding
  { key: "site_name", label: "Website Name", category: "branding" },
  { key: "site_tagline", label: "Primary Tagline", category: "branding" },
  {
    key: "site_sub_tagline",
    label: "Secondary Tagline",
    type: "textarea",
    category: "branding",
  },
  {
    key: "site_description",
    label: "Default Meta Description",
    type: "textarea",
    category: "branding",
  },

  // Home Page Content
  { key: "home_badge_text", label: "Hero Badge Tag", category: "home" },
  {
    key: "home_trust_heading",
    label: "Trust Section Heading",
    category: "home",
  },
  {
    key: "home_trust_heading_highlight",
    label: "Trust Heading Highlighted Word",
    category: "home",
  },
  {
    key: "home_trust_description",
    label: "Trust Section Description",
    type: "textarea",
    category: "home",
  },
  {
    key: "home_features_list",
    label: "Features Checklist (semicolon ; separated)",
    type: "textarea",
    category: "home",
  },
  { key: "home_promo_tag", label: "Promo Card Tag", category: "home" },
  { key: "home_promo_title", label: "Promo Card Title", category: "home" },
  {
    key: "home_promo_description",
    label: "Promo Card Description",
    type: "textarea",
    category: "home",
  },

  // Contact Page Texts
  {
    key: "contact_intro_title",
    label: "Contact Page Intro Title",
    category: "contact",
  },
  {
    key: "contact_intro_description",
    label: "Contact Page Intro Description",
    type: "textarea",
    category: "contact",
  },
  {
    key: "contact_collab_title",
    label: "Partnership Card Title",
    category: "contact",
  },
  {
    key: "contact_collab_description",
    label: "Partnership Card Text",
    type: "textarea",
    category: "contact",
  },

  // Platform Subtitles
  {
    key: "apps_page_subtitle",
    label: "All Apps Page Subtitle",
    category: "platforms",
  },
  ...PLATFORM_LIST.map((p) => ({
    key: `${p.key}_page_subtitle`,
    label: `${p.label} Apps Subtitle`,
    category: "platforms" as const,
  })),
  {
    key: "desktop_page_subtitle",
    label: "Desktop Apps Subtitle (macOS, Windows, Linux)",
    category: "platforms",
  },

  // Links & Contact
  { key: "support_email", label: "Support Email Address", category: "links" },
  { key: "web_url", label: "Production Website URL", category: "links" },
  {
    key: "play_store_url",
    label: "Google Play Developer URL",
    category: "links",
  },
  { key: "app_store_url", label: "Apple App Store URL", category: "links" },

  // Social Links
  { key: "social_x", label: "X (Twitter) Profile URL", category: "social" },
  {
    key: "social_github",
    label: "GitHub Organization URL",
    category: "social",
  },

  // Announcement Banner
  {
    key: "announcement_enabled",
    label: "Enable Announcement Bar (true / false)",
    category: "announcement",
  },
  {
    key: "announcement_text",
    label: "Announcement Message",
    type: "textarea",
    category: "announcement",
  },
];

export default function SiteSettingsAdminPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Storage / Google Drive State
  const [driveStatus, setDriveStatus] = useState<{
    isDriveConnected: boolean;
    folderId: string | null;
    hasCredentials: boolean;
  }>({ isDriveConnected: false, folderId: null, hasCredentials: false });
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [isDisconnectingDrive, setIsDisconnectingDrive] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [testUploadUrl, setTestUploadUrl] = useState("");

  const fetchSettingsAndStatus = async () => {
    try {
      const [settingsRes, statusRes] = await Promise.all([
        fetch("/api/admin/settings"),
        fetch("/api/admin/storage/status"),
      ]);

      if (settingsRes.ok) {
        const rows: Array<{ key: string; value: string }> =
          await settingsRes.json();
        if (Array.isArray(rows)) {
          const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
          // Default redirect URI if unpopulated
          if (!map.GOOGLE_REDIRECT_URI && typeof window !== "undefined") {
            map.GOOGLE_REDIRECT_URI = `${window.location.origin}/api/admin/google-auth-callback`;
          }
          setValues(map);
        }
      }

      if (statusRes.ok) {
        const st = await statusRes.json();
        setDriveStatus(st);
      }
    } catch {
      toast.error("Failed to load site settings or storage status");
    } finally {
      setIsLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: load once on mount
  useEffect(() => {
    fetchSettingsAndStatus();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("google_connected") === "true") {
        toast.success("Successfully connected to Google Drive!");
        window.history.replaceState({}, "", window.location.pathname);
      } else if (params.get("google_error")) {
        toast.error(
          `Google Drive connection error: ${params.get("google_error")}`,
        );
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const allKeys = [
        ...SETTING_FIELDS.map((f) => f.key),
        "GOOGLE_CLIENT_ID",
        "GOOGLE_CLIENT_SECRET",
        "GOOGLE_REDIRECT_URI",
        "GOOGLE_DRIVE_FOLDER_ID",
      ];

      const payload = allKeys.map((k) => ({
        key: k,
        value: (values[k] ?? "").trim(),
        description:
          SETTING_FIELDS.find((f) => f.key === k)?.label || `Setting ${k}`,
      }));

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Settings saved successfully");
        const statusRes = await fetch("/api/admin/storage/status");
        if (statusRes.ok) {
          const st = await statusRes.json();
          setDriveStatus(st);
        }
      } else {
        toast.error("Failed to save settings");
      }
    } catch {
      toast.error("Error saving settings");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleGoogleConnect() {
    setIsConnectingDrive(true);
    try {
      const res = await fetch("/api/admin/google-auth-url");
      if (res.ok) {
        const { authUrl } = await res.json();
        window.location.href = authUrl;
      } else {
        const err = await res.json();
        toast.error(
          err.message ||
            "Please fill in and save Google Client ID, Secret, and Redirect URI first",
        );
      }
    } catch {
      toast.error("Error initiating Google Drive authorization");
    } finally {
      setIsConnectingDrive(false);
    }
  }

  async function handleGoogleDisconnect() {
    if (
      !confirm(
        "Are you sure you want to disconnect Google Drive? Media uploads will fall back to local disk storage.",
      )
    ) {
      return;
    }

    setIsDisconnectingDrive(true);
    try {
      const res = await fetch("/api/admin/storage/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disconnect" }),
      });

      if (res.ok) {
        toast.success("Google Drive disconnected");
        setDriveStatus((prev) => ({ ...prev, isDriveConnected: false }));
      } else {
        toast.error("Failed to disconnect");
      }
    } catch {
      toast.error("Network error during disconnect");
    } finally {
      setIsDisconnectingDrive(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center text-sm text-muted-foreground">
          Loading site settings...
        </div>
      </div>
    );
  }

  const renderSection = (
    title: string,
    icon: React.ReactNode,
    category: SettingField["category"],
  ) => {
    const fields = SETTING_FIELDS.filter((f) => f.category === category);

    return (
      <div className="bg-card border border-border rounded p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <div className="p-2 rounded bg-primary/10 text-primary">{icon}</div>
          <h2 className="font-bold text-base">{title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div
              key={field.key}
              className={field.type === "textarea" ? "md:col-span-2" : ""}
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                {field.label}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  rows={3}
                  value={values[field.key] || ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
                />
              ) : (
                <input
                  type="text"
                  value={values[field.key] || ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Site Settings
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Configure global website metadata, identity, Google Drive cloud
            storage, and integrations
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-xs cursor-pointer outline-none focus:outline-none"
        >
          <HiOutlineCheck className="h-4 w-4" />
          <span>{isSaving ? "Saving..." : "Save All Settings"}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-card border border-border rounded p-6 shadow-xs space-y-5">
          <div className="flex flex-col gap-3 pb-3 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded bg-primary/10 text-primary">
                <HiOutlineCircleStack className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-base">
                  Google Drive Cloud Storage
                </h2>
                <p className="text-xs text-muted-foreground">
                  Stores app icons, screenshots, and page media directly in
                  Google Drive with instant public CDN links
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsGuideOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/10 rounded border border-primary/20 transition-colors cursor-pointer outline-none focus:outline-none"
              >
                <HiOutlineQuestionMarkCircle className="h-4 w-4" />
                <span>Setup Guide</span>
              </button>

              {driveStatus.isDriveConnected ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-semibold border border-green-500/20 shadow-2xs">
                  <HiOutlineCheckCircle className="h-3.5 w-3.5 text-green-500" />
                  <span>Drive Connected</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold border border-amber-500/20 shadow-2xs">
                  <HiOutlineExclamationTriangle className="h-3.5 w-3.5 text-amber-500" />
                  <span>Local Storage Fallback</span>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Google Client ID
              </label>
              <input
                type="text"
                placeholder="xxxx-xxxxxxxx.apps.googleusercontent.com"
                value={values.GOOGLE_CLIENT_ID || ""}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    GOOGLE_CLIENT_ID: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                From Google Cloud Console OAuth 2.0 Credentials
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Google Client Secret
              </label>
              <input
                type="password"
                placeholder="GOCSPX-xxxxxxxxxxxxxx"
                value={values.GOOGLE_CLIENT_SECRET || ""}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    GOOGLE_CLIENT_SECRET: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                OAuth Client Secret (kept securely in site settings)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Authorized Redirect URI
              </label>
              <input
                type="text"
                placeholder="http://localhost:3000/api/admin/google-auth-callback"
                value={values.GOOGLE_REDIRECT_URI || ""}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    GOOGLE_REDIRECT_URI: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Must match the Authorized Redirect URI entered in Google Cloud
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Drive Folder ID (Optional)
              </label>
              <input
                type="text"
                placeholder="Auto-created as 'vecvel-storage' if left empty"
                value={values.GOOGLE_DRIVE_FOLDER_ID || ""}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    GOOGLE_DRIVE_FOLDER_ID: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Leave empty to auto-create and manage "vecvel-storage" in your
                Drive
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-semibold bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors shadow-xs cursor-pointer outline-none focus:outline-none"
            >
              {isSaving ? "Saving..." : "Save Drive Credentials"}
            </button>

            {values.GOOGLE_CLIENT_ID && values.GOOGLE_CLIENT_SECRET && (
              <>
                {!driveStatus.isDriveConnected ? (
                  <button
                    type="button"
                    onClick={handleGoogleConnect}
                    disabled={isConnectingDrive}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer outline-none focus:outline-none"
                  >
                    <HiOutlineArrowUpTray className="h-4 w-4" />
                    <span>
                      {isConnectingDrive
                        ? "Connecting..."
                        : "Connect Google Drive"}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleDisconnect}
                    disabled={isDisconnectingDrive}
                    className="px-4 py-2 text-xs font-semibold text-destructive border border-destructive/20 hover:bg-destructive/10 rounded transition-colors cursor-pointer outline-none focus:outline-none"
                  >
                    {isDisconnectingDrive
                      ? "Disconnecting..."
                      : "Disconnect Drive"}
                  </button>
                )}
              </>
            )}
          </div>

          <div className="border-t border-border/60 pt-4 mt-4 space-y-2">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Test Upload Functionality
            </div>
            <p className="text-xs text-muted-foreground">
              Try uploading any test image below to verify that file uploads
              immediately work with{" "}
              {driveStatus.isDriveConnected
                ? "Google Drive"
                : "local storage fallback"}
              .
            </p>
            <ImageUploadField
              label=""
              value={testUploadUrl}
              onChange={setTestUploadUrl}
              placeholder="Test image will populate here upon upload..."
            />
          </div>
        </div>

        {renderSection(
          "Brand & Identity",
          <HiOutlineGlobeAlt className="h-5 w-5" />,
          "branding",
        )}
        {renderSection(
          "Home Page Dynamic Texts",
          <HiOutlineHome className="h-5 w-5" />,
          "home",
        )}
        {renderSection(
          "Contact Page Dynamic Texts",
          <HiOutlineChatBubbleLeftRight className="h-5 w-5" />,
          "contact",
        )}
        {renderSection(
          "Platform Pages Subtitles",
          <HiOutlineDevicePhoneMobile className="h-5 w-5" />,
          "platforms",
        )}
        {renderSection(
          "Contact & App Store Links",
          <HiOutlineEnvelope className="h-5 w-5" />,
          "links",
        )}
        {renderSection(
          "Social Media Profiles",
          <HiOutlineShare className="h-5 w-5" />,
          "social",
        )}
        {renderSection(
          "Announcement Banner",
          <HiOutlineMegaphone className="h-5 w-5" />,
          "announcement",
        )}
      </form>

      {isGuideOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded p-6 max-w-lg w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-base font-bold text-foreground">
                Google Cloud Drive Setup Guide
              </h3>
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer outline-none focus:outline-none"
              >
                <HiOutlineXMark className="h-5 w-5" />
              </button>
            </div>

            <ol className="text-xs space-y-3 list-decimal list-inside text-muted-foreground leading-relaxed">
              <li>
                Go to{" "}
                <a
                  href="https://console.cloud.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline font-medium"
                >
                  Google Cloud Console
                </a>{" "}
                and create or select a project.
              </li>
              <li>
                Navigate to <strong>APIs &amp; Services &gt; Library</strong>,
                search for <strong>Google Drive API</strong>, and click{" "}
                <strong>Enable</strong>.
              </li>
              <li>
                Go to{" "}
                <strong>APIs &amp; Services &gt; OAuth consent screen</strong>:
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>
                    Select <strong>External</strong>, provide app name (e.g.
                    Vecvel) and contact email.
                  </li>
                  <li>
                    Add scope:{" "}
                    <code>https://www.googleapis.com/auth/drive.file</code>.
                  </li>
                  <li>
                    Add your Google account as a Test User if in Testing mode.
                  </li>
                </ul>
              </li>
              <li>
                Go to <strong>APIs &amp; Services &gt; Credentials</strong>,
                click <strong>Create Credentials &gt; OAuth client ID</strong>:
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>
                    Application type: <strong>Web application</strong>.
                  </li>
                  <li>
                    Authorized redirect URIs: Add{" "}
                    <code className="px-1.5 py-0.5 rounded bg-muted text-foreground">
                      {values.GOOGLE_REDIRECT_URI ||
                        `${typeof window !== "undefined" ? window.location.origin : ""}/api/admin/google-auth-callback`}
                    </code>
                  </li>
                </ul>
              </li>
              <li>
                Copy the generated <strong>Client ID</strong> and{" "}
                <strong>Client Secret</strong> into the fields on this page,
                click <strong>Save Drive Credentials</strong>, then click{" "}
                <strong>Connect Google Drive</strong>.
              </li>
            </ol>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors shadow-xs"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
