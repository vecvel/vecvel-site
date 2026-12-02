"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  HiChevronDown,
  HiChevronUp,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheck,
  HiOutlineDocumentText,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineShieldCheck,
  HiOutlineStar,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import { toast } from "sonner";
import { TablePagination } from "@/components/admin/table-pagination";
import { TableSearchBar } from "@/components/admin/table-search-bar";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";
import {
  type Availability,
  PLATFORM_KEYS,
  PLATFORMS,
  type PlatformKey,
  platformsOf,
} from "@/lib/platforms";
import { cn } from "@/lib/utils";
import { CATEGORY_BASE } from "@/types/apps";

interface AppItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription?: string | null;
  availability?: Availability;
  category: "app" | "game";
  version?: string | null;
  versionMode?: "beta" | "public" | null;
  icon: string;
  link: string;
  buttonText?: string | null;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  privacyPolicy?: string | null;
  termsOfService?: string | null;
  supportEmail?: string | null;
  updatedAt: string;
}

export default function AppsAdminPage() {
  const [apps, setApps] = useState<AppItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [editingVersionAppId, setEditingVersionAppId] = useState<string | null>(
    null,
  );
  const [editingVersionValue, setEditingVersionValue] = useState("");
  const [editingVersionMode, setEditingVersionMode] = useState<
    "beta" | "public"
  >("public");
  const [isSavingVersion, setIsSavingVersion] = useState(false);

  function startEditingVersion(app: AppItem) {
    setEditingVersionAppId(app.id);
    setEditingVersionValue(app.version || "1.0.0");
    setEditingVersionMode((app.versionMode as "beta" | "public") || "public");
  }

  function cancelEditingVersion() {
    setEditingVersionAppId(null);
    setEditingVersionValue("");
  }

  async function handleSaveVersion(appId: string) {
    const trimmed = editingVersionValue.trim();
    if (!trimmed) {
      toast.error("Version cannot be empty");
      return;
    }

    setIsSavingVersion(true);
    setApps((prev) =>
      prev.map((item) =>
        item.id === appId
          ? { ...item, version: trimmed, versionMode: editingVersionMode }
          : item,
      ),
    );

    try {
      const response = await fetch(`/api/admin/apps/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: trimmed,
          versionMode: editingVersionMode,
        }),
      });

      if (response.ok) {
        toast.success(`Version updated to ${trimmed} (${editingVersionMode})`);
        setEditingVersionAppId(null);
      } else {
        fetchApps();
        toast.error("Failed to update version");
      }
    } catch {
      fetchApps();
      toast.error("Network error updating version");
    } finally {
      setIsSavingVersion(false);
    }
  }

  async function quickToggleVersionMode(app: AppItem) {
    const nextMode = app.versionMode === "beta" ? "public" : "beta";
    setApps((prev) =>
      prev.map((item) =>
        item.id === app.id ? { ...item, versionMode: nextMode } : item,
      ),
    );

    try {
      const response = await fetch(`/api/admin/apps/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionMode: nextMode }),
      });

      if (response.ok) {
        toast.success(`Release mode changed to ${nextMode}`);
      } else {
        fetchApps();
        toast.error("Failed to update release mode");
      }
    } catch {
      fetchApps();
      toast.error("Network error updating release mode");
    }
  }

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchApps = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/apps");
      if (response.ok) {
        const data = await response.json();
        setApps(Array.isArray(data) ? data : []);
      }
    } catch {
      toast.error("Failed to load apps");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const filteredApps = useMemo(() => {
    const list = apps.filter((app) => {
      const matchPlatform =
        platformFilter === "all" ||
        platformsOf(app.availability).includes(platformFilter as PlatformKey);
      const matchCategory =
        categoryFilter === "all" || app.category === categoryFilter;
      const matchFeatured =
        featuredFilter === "all"
          ? true
          : featuredFilter === "featured"
            ? app.isFeatured
            : !app.isFeatured;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        app.title.toLowerCase().includes(q) ||
        app.slug.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q);
      return matchPlatform && matchCategory && matchFeatured && matchSearch;
    });

    return list.sort((a, b) => {
      if ((a.sortOrder ?? 0) !== (b.sortOrder ?? 0)) {
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      }
      return (
        new Date(b.updatedAt || 0).getTime() -
        new Date(a.updatedAt || 0).getTime()
      );
    });
  }, [apps, platformFilter, categoryFilter, featuredFilter, searchQuery]);

  const totalPages = Math.ceil(filteredApps.length / pageSize) || 1;
  const paginatedApps = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredApps.slice(start, start + pageSize);
  }, [filteredApps, currentPage, pageSize]);

  async function toggleFeatured(app: AppItem) {
    setTogglingId(app.id);
    const nextFeatured = !app.isFeatured;

    setApps((prev) =>
      prev.map((item) =>
        item.id === app.id ? { ...item, isFeatured: nextFeatured } : item,
      ),
    );

    try {
      const res = await fetch(`/api/admin/apps/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: nextFeatured }),
      });

      if (res.ok) {
        toast.success(
          `"${app.title}" is now ${nextFeatured ? "featured on homepage" : "removed from home featured"}`,
        );
      } else {
        setApps((prev) =>
          prev.map((item) =>
            item.id === app.id ? { ...item, isFeatured: !nextFeatured } : item,
          ),
        );
        toast.error("Failed to update featured status");
      }
    } catch {
      setApps((prev) =>
        prev.map((item) =>
          item.id === app.id ? { ...item, isFeatured: !nextFeatured } : item,
        ),
      );
      toast.error("Network error updating featured status");
    } finally {
      setTogglingId(null);
    }
  }

  async function toggleActive(app: AppItem) {
    setTogglingId(app.id);
    const nextActive = !app.isActive;

    setApps((prev) =>
      prev.map((item) =>
        item.id === app.id ? { ...item, isActive: nextActive } : item,
      ),
    );

    try {
      const response = await fetch(`/api/admin/apps/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });

      if (response.ok) {
        toast.success(
          `App status set to ${nextActive ? "Active" : "Inactive"}`,
        );
      } else {
        setApps((prev) =>
          prev.map((item) =>
            item.id === app.id ? { ...item, isActive: !nextActive } : item,
          ),
        );
        toast.error("Failed to update app status");
      }
    } catch {
      setApps((prev) =>
        prev.map((item) =>
          item.id === app.id ? { ...item, isActive: !nextActive } : item,
        ),
      );
      toast.error("Failed to update app status");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const response = await fetch(`/api/admin/apps/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setApps((prev) => prev.filter((item) => item.id !== id));
        toast.success("App deleted from catalog");
      } else {
        toast.error("Failed to delete app");
      }
    } catch {
      toast.error("Error deleting app");
    }
  }

  async function handleMove(app: AppItem, direction: "up" | "down") {
    const currentIndex = filteredApps.findIndex((item) => item.id === app.id);
    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= filteredApps.length) return;

    const targetApp = filteredApps[targetIndex];
    setUpdatingOrderId(app.id);

    let newAppOrder = targetApp.sortOrder ?? 0;
    let newTargetOrder = app.sortOrder ?? 0;

    // If both had the exact same sortOrder, offset them
    if (newAppOrder === newTargetOrder) {
      if (direction === "up") {
        newAppOrder = Math.max(0, (targetApp.sortOrder ?? 0) - 1);
        if (newAppOrder === (targetApp.sortOrder ?? 0)) {
          newTargetOrder = (targetApp.sortOrder ?? 0) + 1;
        }
      } else {
        newAppOrder = (targetApp.sortOrder ?? 0) + 1;
      }
    }

    setApps((prev) =>
      prev.map((item) => {
        if (item.id === app.id) return { ...item, sortOrder: newAppOrder };
        if (item.id === targetApp.id)
          return { ...item, sortOrder: newTargetOrder };
        return item;
      }),
    );

    try {
      const itemsToUpdate = [{ id: app.id, sortOrder: newAppOrder }];
      if (newTargetOrder !== targetApp.sortOrder) {
        itemsToUpdate.push({ id: targetApp.id, sortOrder: newTargetOrder });
      }

      const res = await fetch("/api/admin/apps/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: itemsToUpdate }),
      });

      if (res.ok) {
        toast.success(`Updated order for "${app.title}" to ${newAppOrder}`);
      } else {
        fetchApps();
        toast.error("Failed to update sort order");
      }
    } catch {
      fetchApps();
      toast.error("Network error updating sort order");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleDirectOrderSave(appId: string, newOrder: number) {
    const target = apps.find((a) => a.id === appId);
    if (!target || target.sortOrder === newOrder) return;

    setUpdatingOrderId(appId);

    setApps((prev) =>
      prev.map((item) =>
        item.id === appId ? { ...item, sortOrder: newOrder } : item,
      ),
    );

    try {
      const res = await fetch(`/api/admin/apps/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: newOrder }),
      });

      if (res.ok) {
        toast.success(`Updated "${target.title}" sort order to ${newOrder}`);
      } else {
        fetchApps();
        toast.error("Failed to update sort order");
      }
    } catch {
      fetchApps();
      toast.error("Network error updating sort order");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Apps & Games Catalog
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your apps and games across Android, iOS, macOS, Windows,
            Linux and Web.
          </p>
        </div>
        <Link
          href={`${ADMIN_BASE_PATH}/apps/new`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs"
        >
          <HiOutlinePlus className="h-4 w-4 stroke-[2.5]" />
          <span>Add New App / Game</span>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1">
          <TableSearchBar
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            placeholder="Search by title, slug, or keywords..."
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded border border-border bg-muted/40 p-1 text-xs">
            {["all", ...PLATFORM_KEYS].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPlatformFilter(p);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  platformFilter === p
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p === "all" ? "All" : PLATFORMS[p as PlatformKey].label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded border border-border bg-muted/40 p-1 text-xs">
            {["all", "app", "game"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategoryFilter(c);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded font-semibold capitalize transition-colors ${
                  categoryFilter === c
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {c === "all" ? "All Types" : c + "s"}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded border border-border bg-muted/40 p-1 text-xs">
            {[
              { id: "all", label: "All Items" },
              { id: "featured", label: "Featured Only" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFeaturedFilter(f.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  featuredFilter === f.id
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3.5 px-3 text-center w-24">Order</th>
                <th className="py-3.5 px-4">App / Game</th>
                <th className="py-3.5 px-4">Platforms</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Version</th>
                <th className="py-3.5 px-4">Home Featured</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-muted-foreground"
                  >
                    Loading catalog...
                  </td>
                </tr>
              ) : paginatedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-muted-foreground"
                  >
                    {apps.length === 0
                      ? "No apps added yet."
                      : "No matching items found."}
                  </td>
                </tr>
              ) : (
                paginatedApps.map((app) => {
                  const overallIndex = filteredApps.findIndex(
                    (item) => item.id === app.id,
                  );
                  const isFirst = overallIndex === 0;
                  const isLast = overallIndex === filteredApps.length - 1;

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-accent/40 transition-colors"
                    >
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <div className="flex flex-col -space-y-0.5">
                            <button
                              type="button"
                              onClick={() => handleMove(app, "up")}
                              disabled={isFirst || updatingOrderId === app.id}
                              className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-25 disabled:pointer-events-none transition-colors"
                              title="Move up in order"
                            >
                              <HiChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(app, "down")}
                              disabled={isLast || updatingOrderId === app.id}
                              className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-25 disabled:pointer-events-none transition-colors"
                              title="Move down in order"
                            >
                              <HiChevronDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            type="number"
                            min={0}
                            defaultValue={app.sortOrder ?? 0}
                            key={`${app.id}-${app.sortOrder}`}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val) && val !== app.sortOrder) {
                                handleDirectOrderSave(app.id, Math.max(0, val));
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                (e.target as HTMLInputElement).blur();
                              }
                            }}
                            className="w-12 h-7 text-center text-xs font-medium border border-input rounded bg-background text-foreground outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 shadow-2xs"
                            title="Edit sort order number directly and press Enter or click outside to save"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded bg-muted flex items-center justify-center font-bold text-xs uppercase overflow-hidden border border-border shrink-0">
                            {app.icon?.startsWith("http") ||
                            app.icon?.startsWith("/") ? (
                              <img
                                src={app.icon}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              app.title.slice(0, 2)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">
                              {app.title}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                              {app.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {platformsOf(app.availability).map((p) => (
                            <span
                              key={p}
                              title={
                                app.availability?.[p]?.url
                                  ? "Live"
                                  : "Coming soon"
                              }
                              className="text-xs font-semibold px-2 py-0.5 rounded-xs bg-secondary text-secondary-foreground"
                            >
                              {PLATFORMS[p].label}
                              {!app.availability?.[p]?.url && (
                                <span className="text-muted-foreground">
                                  {" "}
                                  (soon)
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="capitalize text-xs text-muted-foreground font-semibold">
                          {app.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {editingVersionAppId === app.id ? (
                          <div className="inline-flex items-center gap-1.5 p-1 rounded bg-muted/50 border border-border">
                            <input
                              type="text"
                              // biome-ignore lint/a11y/noAutofocus: the inline version editor opens on click and should take focus
                              autoFocus
                              value={editingVersionValue}
                              onChange={(e) =>
                                setEditingVersionValue(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleSaveVersion(app.id);
                                if (e.key === "Escape") cancelEditingVersion();
                              }}
                              disabled={isSavingVersion}
                              placeholder="1.0.0"
                              className="w-20 px-2 py-1 text-xs border border-input rounded bg-background text-foreground outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus:border-input font-medium"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingVersionMode((prev) =>
                                  prev === "beta" ? "public" : "beta",
                                )
                              }
                              disabled={isSavingVersion}
                              className={cn(
                                "px-2 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer outline-none focus:outline-none",
                                editingVersionMode === "beta"
                                  ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/30"
                                  : "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 hover:bg-green-500/20",
                              )}
                              title="Click to toggle Beta / Public"
                            >
                              {editingVersionMode === "beta"
                                ? "Beta"
                                : "Public"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveVersion(app.id)}
                              disabled={isSavingVersion}
                              className="p-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-2xs cursor-pointer outline-none focus:outline-none"
                              title="Save version (Enter)"
                            >
                              <HiOutlineCheck className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditingVersion}
                              disabled={isSavingVersion}
                              className="p-1 rounded bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors cursor-pointer outline-none focus:outline-none"
                              title="Cancel (Esc)"
                            >
                              <HiOutlineXMark className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="group flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditingVersion(app)}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-muted/70 transition-colors text-left cursor-pointer outline-none focus:outline-none"
                              title="Click to edit version"
                            >
                              <span className="text-xs font-semibold text-foreground">
                                {app.version || "1.0.0"}
                              </span>
                              <HiOutlinePencilSquare className="h-3.5 w-3.5 text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                            <button
                              type="button"
                              onClick={() => quickToggleVersionMode(app)}
                              className={cn(
                                "text-[10px] px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer border outline-none focus:outline-none",
                                app.versionMode === "beta"
                                  ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/30"
                                  : "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 hover:bg-green-500/20",
                              )}
                              title="Click to toggle Public / Beta mode"
                            >
                              {app.versionMode === "beta" ? "Beta" : "Public"}
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(app)}
                          disabled={togglingId === app.id}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all border shadow-xs outline-none focus:outline-none cursor-pointer",
                            app.isFeatured
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                              : "bg-muted/40 text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground",
                          )}
                          title="Click to toggle featured placement on homepage"
                        >
                          <HiOutlineStar
                            className={cn(
                              "h-3.5 w-3.5",
                              app.isFeatured && "fill-current text-amber-500",
                            )}
                          />
                          <span>
                            {app.isFeatured ? "Featured" : "Standard"}
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => toggleActive(app)}
                          disabled={togglingId === app.id}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all border shadow-xs outline-none focus:outline-none cursor-pointer",
                            app.isActive
                              ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/25 hover:bg-green-500/20"
                              : "bg-destructive/10 text-destructive border-destructive/25 hover:bg-destructive/20",
                          )}
                          title="Click to toggle active status"
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              app.isActive ? "bg-green-500" : "bg-destructive",
                            )}
                          />
                          <span>{app.isActive ? "Active" : "Inactive"}</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={`${CATEGORY_BASE[app.category]}/${app.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-muted-foreground hover:text-foreground rounded hover:bg-accent transition-colors"
                            title="View Public Page"
                          >
                            <HiOutlineArrowTopRightOnSquare className="h-4 w-4" />
                          </a>
                          <a
                            href={`${CATEGORY_BASE[app.category]}/${app.slug}/privacy`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-muted-foreground hover:text-green-500 rounded hover:bg-accent transition-colors"
                            title="View Dynamic Privacy Policy"
                          >
                            <HiOutlineShieldCheck className="h-4 w-4" />
                          </a>
                          <a
                            href={`${CATEGORY_BASE[app.category]}/${app.slug}/terms`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-muted-foreground hover:text-blue-500 rounded hover:bg-accent transition-colors"
                            title="View Dynamic Terms of Service"
                          >
                            <HiOutlineDocumentText className="h-4 w-4" />
                          </a>
                          <a
                            href={`${CATEGORY_BASE[app.category]}/${app.slug}/support`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-muted-foreground hover:text-primary rounded hover:bg-accent transition-colors"
                            title="View Dynamic Support Desk"
                          >
                            <HiOutlineChatBubbleLeftRight className="h-4 w-4" />
                          </a>
                          <Link
                            href={`${ADMIN_BASE_PATH}/apps/${app.id}/edit`}
                            className="p-1.5 text-muted-foreground hover:text-foreground rounded hover:bg-accent transition-colors"
                            title="Edit App/Game"
                          >
                            <HiOutlinePencilSquare className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(app.id, app.title)}
                            className="p-1.5 text-destructive hover:bg-destructive/10 rounded transition-colors"
                            title="Delete"
                          >
                            <HiOutlineTrash className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredApps.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
}
