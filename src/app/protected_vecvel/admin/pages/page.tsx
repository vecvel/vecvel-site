"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlineDocumentText, HiOutlinePlus } from "react-icons/hi2";
import { toast } from "sonner";
import { TableSearchBar } from "@/components/admin/table-search-bar";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

interface PageItem {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  updatedAt: string;
}

export default function PagesManagementPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  function fetchPages() {
    setIsLoading(true);
    fetch("/api/admin/pages")
      .then((res) => res.json())
      .then((data) => setPages(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Failed to load pages"))
      .finally(() => setIsLoading(false));
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: load once on mount
  useEffect(() => {
    fetchPages();
  }, []);

  const filteredPages = pages.filter(
    (page) =>
      page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      page.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (page.description &&
        page.description.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  async function handleCreatePage(e: React.FormEvent) {
    e.preventDefault();
    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          slug: newSlug,
          description: newDescription,
          content: `# ${newTitle}\n\nWrite your page content here...`,
        }),
      });

      if (response.ok) {
        toast.success("Page created successfully");
        setIsCreateOpen(false);
        setNewTitle("");
        setNewSlug("");
        setNewDescription("");
        fetchPages();
      } else {
        const data = await response.json();
        toast.error(data.message || "Failed to create page");
      }
    } catch {
      toast.error("Error creating page");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Pages CMS</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your legal, informational, and custom pages
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 transition-colors shadow-xs"
        >
          <HiOutlinePlus className="h-4 w-4" />
          <span>New Page</span>
        </button>
      </div>

      <div className="max-w-md">
        <TableSearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search pages by title or slug..."
        />
      </div>

      <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-muted/20">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            All Pages ({filteredPages.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            Loading pages...
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            {pages.length === 0
              ? "No pages found. Create your first page."
              : "No matching pages."}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredPages.map((page) => (
              <Link
                key={page.id}
                href={`${ADMIN_BASE_PATH}/pages/${page.slug}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-accent/40 transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="p-2.5 rounded bg-primary/10 text-primary shrink-0">
                    <HiOutlineDocumentText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {page.title}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      /{page.slug}
                    </div>
                    {page.description && (
                      <div className="text-xs text-muted-foreground mt-1 truncate max-w-xl">
                        {page.description}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                  Updated: {new Date(page.updatedAt).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-card border border-border rounded max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-lg">Create New CMS Page</h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Page Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value);
                    if (!newSlug) {
                      setNewSlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"),
                      );
                    }
                  }}
                  className="w-full px-3 py-2 text-sm border border-input rounded bg-background"
                  placeholder="e.g. Terms of Service"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={newSlug}
                  onChange={(e) =>
                    setNewSlug(
                      e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
                    )
                  }
                  className="w-full px-3 py-2 text-sm border border-input rounded bg-background"
                  placeholder="e.g. terms-of-service"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-input rounded bg-background"
                  placeholder="Short description for SEO"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-input rounded text-sm font-medium hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {isCreating ? "Creating..." : "Create Page"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
