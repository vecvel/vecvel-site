"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineCheck,
  HiOutlineCodeBracket,
  HiOutlineEye,
  HiOutlineGlobeAlt,
  HiOutlineLightBulb,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi2";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

interface PageData {
  id: string;
  slug: string;
  title: string;
  content: string;
  description?: string | null;
  metadata?: Record<string, any> | null;
  updatedAt: string;
}

interface ValueCard {
  title: string;
  description: string;
  icon: string;
  color: string;
  highlightColorClass: string;
}

export default function PageEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const [page, setPage] = useState<PageData | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [metadataJson, setMetadataJson] = useState("{}");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [contentViewMode, setContentViewMode] = useState<"write" | "preview">(
    "write",
  );
  const [metadataViewMode, setMetadataViewMode] = useState<"visual" | "json">(
    "visual",
  );

  // Structured About Page State
  const [aboutValues, setAboutValues] = useState<ValueCard[]>([]);
  const [aboutVisionHeading, setAboutVisionHeading] = useState("Our Vision");
  const [aboutVisionParagraphs, setAboutVisionParagraphs] = useState("");

  useEffect(() => {
    async function fetchPage() {
      try {
        const response = await fetch(`/api/admin/pages/${slug}`);
        if (response.ok) {
          const data = await response.json();
          setPage(data);
          setTitle(data.title);
          setDescription(data.description || "");
          setContent(data.content);
          setMetadataJson(JSON.stringify(data.metadata || {}, null, 2));

          // If about page, populate visual fields
          if (slug === "about" && data.metadata) {
            if (Array.isArray(data.metadata.values)) {
              setAboutValues(data.metadata.values);
            }
            if (data.metadata.vision) {
              setAboutVisionHeading(
                data.metadata.vision.heading || "Our Vision",
              );
              if (Array.isArray(data.metadata.vision.paragraphs)) {
                setAboutVisionParagraphs(
                  data.metadata.vision.paragraphs.join("\n\n"),
                );
              }
            }
          }
        } else {
          toast.error("Page not found");
          router.push(`${ADMIN_BASE_PATH}/pages`);
        }
      } catch {
        toast.error("Error fetching page");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPage();
  }, [slug, router]);

  // Sync visual about edits back into metadataJson
  function syncAboutMetadata(
    updatedValues: ValueCard[],
    updatedHeading: string,
    updatedParagraphs: string,
  ) {
    let currentMeta: Record<string, any> = {};
    try {
      currentMeta = JSON.parse(metadataJson || "{}");
    } catch {
      currentMeta = {};
    }

    const nextMeta = {
      ...currentMeta,
      values: updatedValues,
      vision: {
        heading: updatedHeading,
        paragraphs: updatedParagraphs
          .split("\n\n")
          .map((p) => p.trim())
          .filter(Boolean),
      },
    };

    setMetadataJson(JSON.stringify(nextMeta, null, 2));
    setHasChanges(true);
  }

  function handleAddValueCard() {
    const newCard: ValueCard = {
      title: "New Value",
      description: "Describe this core value principle...",
      icon: "Shield",
      color: "text-primary",
      highlightColorClass: "bg-primary",
    };
    const next = [...aboutValues, newCard];
    setAboutValues(next);
    syncAboutMetadata(next, aboutVisionHeading, aboutVisionParagraphs);
  }

  function handleUpdateValueCard(
    index: number,
    field: keyof ValueCard,
    value: string,
  ) {
    const next = [...aboutValues];
    next[index] = { ...next[index], [field]: value };
    setAboutValues(next);
    syncAboutMetadata(next, aboutVisionHeading, aboutVisionParagraphs);
  }

  function handleRemoveValueCard(index: number) {
    const next = aboutValues.filter((_, i) => i !== index);
    setAboutValues(next);
    syncAboutMetadata(next, aboutVisionHeading, aboutVisionParagraphs);
  }

  async function handleSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setIsSaving(true);

    let parsedMeta = {};
    try {
      parsedMeta = JSON.parse(metadataJson || "{}");
    } catch {
      toast.error("Metadata must be valid JSON");
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch(`/api/admin/pages/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          content,
          metadata: parsedMeta,
        }),
      });

      if (response.ok) {
        toast.success("Page saved successfully");
        setHasChanges(false);
      } else {
        const err = await response.json();
        toast.error(err.message || "Failed to save page");
      }
    } catch {
      toast.error("Error saving page");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !confirm(
        `Are you sure you want to delete page "/${slug}"? This action cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/pages/${slug}`, {
        method: "DELETE",
      });
      if (response.ok) {
        toast.success("Page deleted");
        router.push(`${ADMIN_BASE_PATH}/pages`);
      } else {
        toast.error("Failed to delete page");
      }
    } catch {
      toast.error("Error deleting page");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center text-sm text-muted-foreground">
          Loading page editor...
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={`${ADMIN_BASE_PATH}/pages`}
            className="p-2 rounded border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title="Back to Pages"
          >
            <HiOutlineArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {title || slug}
            </h1>
            <p className="text-xs text-muted-foreground">/{slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/${slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-input rounded text-xs font-medium bg-card hover:bg-accent transition-colors"
          >
            <HiOutlineGlobeAlt className="h-4 w-4" />
            <span>View Public</span>
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-destructive/20 text-destructive rounded text-xs font-medium hover:bg-destructive/10 transition-colors"
          >
            <HiOutlineTrash className="h-4 w-4" />
            <span>Delete</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-xs"
          >
            <HiOutlineCheck className="h-4 w-4" />
            <span>
              {isSaving ? "Saving..." : hasChanges ? "Save Changes *" : "Saved"}
            </span>
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded p-6 shadow-xs space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Page Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setHasChanges(true);
            }}
            className="w-full px-3.5 py-2.5 text-base font-semibold border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="e.g. Privacy Policy"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Meta Description (for SEO)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setHasChanges(true);
            }}
            className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="Short description of this page..."
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Page Content (Markdown / Text)
            </label>
            <div className="inline-flex rounded border border-border p-0.5 bg-muted/30">
              <button
                type="button"
                onClick={() => setContentViewMode("write")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-all ${
                  contentViewMode === "write"
                    ? "bg-background shadow-xs text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setContentViewMode("preview")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-all ${
                  contentViewMode === "preview"
                    ? "bg-background shadow-xs text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <HiOutlineEye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>
          </div>

          {contentViewMode === "write" ? (
            <RichTextEditor
              value={content}
              onChange={(val) => {
                setContent(val);
                setHasChanges(true);
              }}
              minHeight={350}
              placeholder="Write page content in visual editor or toggle Source view..."
            />
          ) : (
            <div className="w-full min-h-[350px] p-6 border border-input rounded bg-muted/10 overflow-y-auto">
              <MarkdownRenderer content={content} />
            </div>
          )}
        </div>

        {slug === "about" && (
          <div className="border border-primary/20 rounded p-5 bg-primary/5 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-primary/15">
              <div className="flex items-center gap-2">
                <HiOutlineLightBulb className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-base text-foreground">
                  About Page Dynamic Sections
                </h3>
              </div>
              <div className="inline-flex rounded border border-border p-0.5 bg-background">
                <button
                  type="button"
                  onClick={() => setMetadataViewMode("visual")}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-all ${
                    metadataViewMode === "visual"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  Visual Cards
                </button>
                <button
                  type="button"
                  onClick={() => setMetadataViewMode("json")}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-all ${
                    metadataViewMode === "json"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  Raw JSON
                </button>
              </div>
            </div>

            {metadataViewMode === "visual" ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Core Values Cards ({aboutValues.length})
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddValueCard}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
                    >
                      <HiOutlinePlus className="w-3.5 h-3.5" />
                      <span>Add Value Card</span>
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {aboutValues.map((card, index) => (
                      <div
                        key={index}
                        className="bg-card border border-border rounded p-4 space-y-3 relative shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-muted-foreground">
                            #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveValueCard(index)}
                            className="p-1 text-destructive/70 hover:text-destructive transition-colors"
                            title="Remove Card"
                          >
                            <HiOutlineTrash className="w-4 h-4" />
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={card.title}
                            onChange={(e) =>
                              handleUpdateValueCard(
                                index,
                                "title",
                                e.target.value,
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs font-medium border border-input rounded bg-background"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={card.description}
                            onChange={(e) =>
                              handleUpdateValueCard(
                                index,
                                "description",
                                e.target.value,
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-input rounded bg-background"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                              Icon Name
                            </label>
                            <select
                              value={card.icon}
                              onChange={(e) =>
                                handleUpdateValueCard(
                                  index,
                                  "icon",
                                  e.target.value,
                                )
                              }
                              className="w-full px-2 py-1.5 text-xs border border-input rounded bg-background"
                            >
                              <option value="Shield">Shield</option>
                              <option value="Zap">Zap</option>
                              <option value="InfinityIcon">Infinity</option>
                              <option value="Heart">Heart</option>
                              <option value="Star">Star</option>
                              <option value="Lightbulb">Lightbulb</option>
                              <option value="Lock">Lock</option>
                              <option value="Check">Check</option>
                              <option value="Globe">Globe</option>
                              <option value="Smartphone">Smartphone</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                              Color Class
                            </label>
                            <input
                              type="text"
                              value={card.color}
                              onChange={(e) => {
                                handleUpdateValueCard(
                                  index,
                                  "color",
                                  e.target.value,
                                );
                                handleUpdateValueCard(
                                  index,
                                  "highlightColorClass",
                                  e.target.value.replace("text-", "bg-"),
                                );
                              }}
                              placeholder="text-green-500"
                              className="w-full px-2 py-1.5 text-xs border border-input rounded bg-background"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-primary/15">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Vision Section
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Vision Heading
                    </label>
                    <input
                      type="text"
                      value={aboutVisionHeading}
                      onChange={(e) => {
                        setAboutVisionHeading(e.target.value);
                        syncAboutMetadata(
                          aboutValues,
                          e.target.value,
                          aboutVisionParagraphs,
                        );
                      }}
                      className="w-full px-3 py-2 text-sm font-semibold border border-input rounded bg-background"
                      placeholder="Our Vision"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Vision Paragraphs (Separate paragraphs with double
                      newline)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutVisionParagraphs}
                      onChange={(e) => {
                        setAboutVisionParagraphs(e.target.value);
                        syncAboutMetadata(
                          aboutValues,
                          aboutVisionHeading,
                          e.target.value,
                        );
                      }}
                      className="w-full px-3 py-2 text-sm border border-input rounded bg-background"
                      placeholder="Paragraph 1&#10;&#10;Paragraph 2"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {(slug !== "about" || metadataViewMode === "json") && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Custom Metadata (JSON)
              </label>
              <span className="text-[11px] text-muted-foreground">
                Valid JSON required
              </span>
            </div>
            <textarea
              rows={6}
              value={metadataJson}
              onChange={(e) => {
                setMetadataJson(e.target.value);
                setHasChanges(true);
              }}
              className="w-full px-3.5 py-2.5 text-xs border border-input rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 leading-relaxed"
              placeholder="{}"
            />
          </div>
        )}
      </div>
    </div>
  );
}
