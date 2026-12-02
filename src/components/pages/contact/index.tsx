"use client";

import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Tag,
  User,
} from "lucide-react";
import { useState } from "react";
import { FaInstagram, FaLinkedin } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  APP_NAME,
  APP_NAME_LOWERCASE,
  HANDLE_SUFFIX,
  SOCIAL_HANDLE,
  SUPPORT_EMAIL,
} from "@/data/constants";
import { cn } from "@/lib/utils";

interface ContactPageProps {
  siteSettings?: Record<string, string>;
}

export default function ContactPage({ siteSettings = {} }: ContactPageProps) {
  const emailVal = siteSettings.support_email || SUPPORT_EMAIL;
  const socialHandle = siteSettings.social_twitter || SOCIAL_HANDLE;
  const instaHandle =
    siteSettings.social_instagram || `${socialHandle}${HANDLE_SUFFIX}`;
  const linkedinHandle =
    siteSettings.social_linkedin || `company/${APP_NAME_LOWERCASE}`;
  const appName = siteSettings.site_name || APP_NAME;

  const introTitle = siteSettings.contact_intro_title || "Get in Touch";
  const introDescription =
    siteSettings.contact_intro_description ||
    "Have a question, feedback, or an app suggestion? We'd love to hear from you. Drop us a message below or reach out via our direct channels.";
  const collabTitle =
    siteSettings.contact_collab_title || "Collaborations & Inquiries";
  const collabDescription =
    siteSettings.contact_collab_description ||
    "Interested in partnerships, cross-promotions, or enterprise integrations? Drop a note or reach us directly at";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const contactMethods = [
    {
      title: "Email Support",
      description: "For technical issues, bug reports, or general inquiries.",
      value: emailVal,
      icon: Mail,
      href: `mailto:${emailVal}`,
      highlightColorClass: "bg-indigo-500",
      iconColorClass:
        "bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 dark:bg-indigo-500/20",
    },
    {
      title: "X (formerly Twitter)",
      description: "Follow us for updates and quick support via DM.",
      value: socialHandle,
      icon: FaXTwitter,
      href: `https://twitter.com/${socialHandle.replace("@", "")}`,
      isExternal: true,
      highlightColorClass: "bg-neutral-500",
      iconColorClass:
        "bg-neutral-500/10 text-neutral-800 dark:text-neutral-200 dark:bg-neutral-500/20",
    },
    {
      title: "Instagram",
      description: "Check our latest features and app or game updates.",
      value: instaHandle,
      icon: FaInstagram,
      href: `https://instagram.com/${instaHandle.replace("@", "")}`,
      isExternal: true,
      highlightColorClass: "bg-pink-500",
      iconColorClass:
        "bg-pink-500/10 text-pink-500 dark:text-pink-400 dark:bg-pink-500/20",
    },
    {
      title: "LinkedIn",
      description: "Connect with us for professional inquiries.",
      value: linkedinHandle,
      icon: FaLinkedin,
      href: `https://linkedin.com/${linkedinHandle.startsWith("company/") ? linkedinHandle : `company/${linkedinHandle}`}`,
      isExternal: true,
      highlightColorClass: "bg-blue-600",
      iconColorClass:
        "bg-blue-600/10 text-blue-600 dark:text-blue-400 dark:bg-blue-600/20",
    },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim() || !message.trim()) {
      toast.error("Please fill in your name and message.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          mobile: mobile.trim() || undefined,
          subject: subject.trim() || undefined,
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to send message");
      }

      toast.success("Thank you! Your message has been sent successfully.");
      setIsSubmitted(true);
      setName("");
      setEmail("");
      setMobile("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      toast.error(
        err.message || "An error occurred while sending your message.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pt-6 pb-12 space-y-12">
      <div>
        <h1 className="text-xl sm:text-4xl font-extrabold font-display">
          {(() => {
            const parts = introTitle.split(" ");
            if (parts.length > 1) {
              const lastWord = parts.pop();
              return (
                <>
                  {parts.join(" ")}{" "}
                  <span className="text-primary">{lastWord}</span>
                </>
              );
            }
            return <span className="text-primary">{introTitle}</span>;
          })()}
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-base sm:text-lg leading-relaxed">
          {introDescription}
        </p>
      </div>

      <div className="grid grid-cols-1 h-full lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 h-full">
          <Card className="border h-full border-primary/10 bg-card/65 backdrop-blur-md rounded">
            <CardHeader className="p-6 sm:p-8 pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded bg-primary/10 text-primary">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">
                    Send Us a Message
                  </CardTitle>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    Fill in the form and our team will get back to you shortly.
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 sm:p-8 pt-2">
              {isSubmitted ? (
                <div className="py-12 px-4 text-center space-y-4 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold">Message Received!</h3>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out to {appName}. Our team will
                    review your message and respond as soon as possible.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsSubmitted(false)}
                    className="mt-4"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary" /> Your Name
                        *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        maxLength={100}
                        className="w-full px-3.5 py-2.5 text-sm rounded border border-input bg-background/70 focus:bg-background focus:outline-none focus:ring-0 focus:border-input transition-all"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-primary" /> Email
                        Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        maxLength={150}
                        className="w-full px-3.5 py-2.5 text-sm rounded border border-input bg-background/70 focus:bg-background focus:outline-none focus:ring-0 focus:border-input transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-primary" /> Phone /
                        WhatsApp (Optional)
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        maxLength={30}
                        className="w-full px-3.5 py-2.5 text-sm rounded border border-input bg-background/70 focus:bg-background focus:outline-none focus:ring-0 focus:border-input transition-all"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-primary" /> Subject
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Feedback / Support / Partnership"
                        maxLength={150}
                        className="w-full px-3.5 py-2.5 text-sm rounded border border-input bg-background/70 focus:bg-background focus:outline-none focus:ring-0 focus:border-input transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-primary" />{" "}
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help you today? Please share any feedback, questions, or ideas..."
                      maxLength={5000}
                      className="w-full px-3.5 py-2.5 text-sm rounded border border-input bg-background/70 focus:bg-background focus:outline-none focus:ring-0 focus:border-input transition-all resize-y"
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
                    className="w-full rounded text-base font-semibold gap-2 shadow-md hover:shadow-lg transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        <span>Sending message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-4">
            {contactMethods.map((method, i) => {
              const CardContentWrapper = (
                <Card className="group border border-primary/10 bg-card/65 backdrop-blur-md rounded transition-colors cursor-pointer">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div
                      className={cn(
                        "p-3 rounded shrink-0",
                        method.iconColorClass,
                      )}
                    >
                      <method.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-foreground">
                        {method.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {method.description}
                      </p>
                      <p className="text-xs font-semibold text-primary group-hover:underline truncate mt-1">
                        {method.value}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );

              if (method.isExternal) {
                return (
                  <a
                    key={i}
                    href={method.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block focus:outline-hidden"
                  >
                    {CardContentWrapper}
                  </a>
                );
              }

              return (
                <a
                  key={i}
                  href={method.href}
                  className="block focus:outline-hidden"
                >
                  {CardContentWrapper}
                </a>
              );
            })}
          </div>

          <Card className="border border-primary/10 bg-card/65 backdrop-blur-md rounded p-5">
            <div className="flex gap-3.5 items-start">
              <div className="p-2.5 rounded bg-primary/10 text-primary shrink-0 mt-0.5">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold">{collabTitle}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {collabDescription.includes(emailVal) ? (
                    collabDescription
                  ) : (
                    <>
                      {collabDescription}{" "}
                      <a
                        href={`mailto:${emailVal}`}
                        className="text-primary underline font-medium"
                      >
                        {emailVal}
                      </a>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
