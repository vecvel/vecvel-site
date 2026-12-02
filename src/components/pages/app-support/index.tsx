"use client";

import { useState } from "react";
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheckCircle,
  HiOutlineDevicePhoneMobile,
  HiOutlineEnvelope,
  HiOutlinePaperAirplane,
  HiOutlineTag,
  HiOutlineUser,
} from "react-icons/hi2";
import { toast } from "sonner";
import { AppSubpageHeader } from "@/components/apps/app-subpage-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME, SUPPORT_EMAIL } from "@/data/constants";
import { PLATFORMS, type PlatformKey } from "@/lib/platforms";
import type { Item } from "@/types/apps";

interface AppSupportPageProps {
  app: Item;
  siteSettings?: Record<string, string>;
}

export default function AppSupportPage({
  app,
  siteSettings = {},
}: AppSupportPageProps) {
  const brand = siteSettings.site_name || APP_NAME;
  const directEmail =
    app.supportEmail || siteSettings.support_email || SUPPORT_EMAIL;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [appVersion, setAppVersion] = useState(app.version || "1.0.0");
  const [deviceInfo, setDeviceInfo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [platform, setPlatform] = useState<PlatformKey | "">(
    app.platforms.length === 1 ? app.platforms[0] : "",
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim() || !message.trim()) {
      toast.error("Please provide your name and a description of your issue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const detailedSubject = subject.trim()
        ? `[${app.title}] ${subject.trim()}`
        : `[${app.title}] Support Enquiry`;

      let messageBody = message.trim();
      if (appVersion || deviceInfo) {
        messageBody += `\n\n--- App & Device Telemetry ---\nApp: ${app.title} (${platform ? PLATFORMS[platform].label : "platform not given"})\nVersion: ${appVersion || "N/A"}\nDevice / OS: ${deviceInfo.trim() || "N/A"}`;
      }

      const res = await fetch("/api/admin/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          mobile: mobile.trim() || undefined,
          subject: detailedSubject,
          message: messageBody,
          appName: app.title,
          appSlug: app.slug,
          platform: platform || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to submit support enquiry");
      }

      toast.success(
        `Thank you! Your enquiry for ${app.title} has been received.`,
      );
      setIsSubmitted(true);
      setName("");
      setEmail("");
      setMobile("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      toast.error(
        err.message || "An error occurred while submitting your message.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <AppSubpageHeader app={app} page="support" brand={brand} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <Card className="border-0 bg-surface rounded-md shadow-none">
            <CardHeader className="p-6 sm:p-8 pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded bg-primary/10 text-primary shrink-0 mt-0.5">
                  <HiOutlineChatBubbleLeftRight className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">
                    Submit Enquiry
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Our team directly monitors and responds to all {app.title}{" "}
                    submissions.
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 sm:p-8 pt-2">
              {isSubmitted ? (
                <div className="p-6 rounded bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                    <HiOutlineCheckCircle className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold">Enquiry Received!</h3>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out regarding{" "}
                    <strong>{app.title}</strong>. Our engineering and support
                    team will inspect your message and reply via email.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsSubmitted(false)}
                    className="mt-4 rounded-sm"
                  >
                    Submit Another Enquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <HiOutlineUser className="w-3.5 h-3.5 text-primary" />{" "}
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex Smith"
                        maxLength={100}
                        className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <HiOutlineEnvelope className="w-3.5 h-3.5 text-primary" />{" "}
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@example.com"
                        maxLength={150}
                        className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field"
                      />
                    </div>
                  </div>

                  {app.platforms.length > 1 && (
                    <div>
                      <label
                        htmlFor="support-platform"
                        className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5"
                      >
                        <HiOutlineDevicePhoneMobile className="w-3.5 h-3.5 text-primary" />{" "}
                        Platform
                      </label>
                      <select
                        id="support-platform"
                        value={platform}
                        onChange={(e) =>
                          setPlatform(e.target.value as PlatformKey | "")
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field appearance-none"
                      >
                        <option value="">Which platform are you using?</option>
                        {app.platforms.map((key) => (
                          <option key={key} value={key}>
                            {PLATFORMS[key].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <HiOutlineTag className="w-3.5 h-3.5 text-primary" />{" "}
                        App Version
                      </label>
                      <input
                        type="text"
                        value={appVersion}
                        onChange={(e) => setAppVersion(e.target.value)}
                        placeholder="e.g. 1.0.0"
                        maxLength={50}
                        className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <HiOutlineDevicePhoneMobile className="w-3.5 h-3.5 text-primary" />{" "}
                        Device / OS (Optional)
                      </label>
                      <input
                        type="text"
                        value={deviceInfo}
                        onChange={(e) => setDeviceInfo(e.target.value)}
                        placeholder="e.g. Pixel 8, Android 14"
                        maxLength={100}
                        className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                      <HiOutlineTag className="w-3.5 h-3.5 text-primary" />{" "}
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Bug report, question about calculations, or feature idea"
                      maxLength={150}
                      className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                      <HiOutlineChatBubbleLeftRight className="w-3.5 h-3.5 text-primary" />{" "}
                      Describe Your Issue / Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={`Please describe what happened, any error messages, or what assistance you need with ${app.title}...`}
                      maxLength={5000}
                      className="w-full px-3.5 py-2.5 text-sm rounded-sm bg-surface-field resize-y"
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground mt-1">
                      <span>Minimum 5 characters</span>
                      <span>{message.length} / 5,000</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full rounded-sm text-base font-semibold gap-2 "
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        <span>Sending enquiry...</span>
                      </>
                    ) : (
                      <>
                        <HiOutlinePaperAirplane className="w-4 h-4" />
                        <span>Send Message to {brand}</span>
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="border-0 bg-surface rounded-md shadow-none p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-primary/10 text-primary">
                <HiOutlineEnvelope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">Direct Email Support</h3>
                <p className="text-xs text-muted-foreground">
                  Prefer emailing directly?
                </p>
              </div>
            </div>
            <a
              href={`mailto:${directEmail}?subject=${encodeURIComponent(`[Support Enquiry] ${app.title}`)}`}
              className="block p-3 rounded-sm bg-surface-field text-sm font-medium break-all"
            >
              {directEmail}
            </a>
          </Card>
        </div>
      </div>
    </div>
  );
}
