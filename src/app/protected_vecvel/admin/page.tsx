"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineArrowUpRight,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlinePlus,
  HiOutlineSquare3Stack3D,
} from "react-icons/hi2";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";
import {
  type Availability,
  formatPlatformList,
  platformsOf,
} from "@/lib/platforms";

interface DashboardData {
  stats: {
    totalApps: number;
    totalPages: number;
    totalMessages: number;
    unreadMessages: number;
    status: string;
  };
  recentApps: Array<{
    id: string;
    slug: string;
    title: string;
    availability: Availability;
    category: string;
    isActive: boolean;
    updatedAt: string;
  }>;
  recentPages: Array<{
    id: string;
    slug: string;
    title: string;
    updatedAt: string;
  }>;
  recentMessages: Array<{
    id: string;
    name: string;
    email: string | null;
    subject: string | null;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch("/api/admin/stats");
        if (response.ok) {
          const resData = await response.json();
          setData(resData);
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Welcome to Vecvel Content Management System
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`${ADMIN_BASE_PATH}/apps`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 transition-colors shadow-xs"
          >
            <HiOutlinePlus className="h-4 w-4" />
            <span>Manage Apps</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 border border-input bg-card text-foreground rounded text-sm font-medium hover:bg-accent transition-colors shadow-xs"
          >
            <span>Live Site</span>
            <HiOutlineArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-card border border-border rounded p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Total Catalog Apps
            </p>
            <div className="text-3xl font-extrabold">
              {isLoading ? "—" : data?.stats.totalApps}
            </div>
          </div>
          <div className="p-3 bg-primary/10 text-primary rounded">
            <HiOutlineSquare3Stack3D className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              CMS Pages
            </p>
            <div className="text-3xl font-extrabold">
              {isLoading ? "—" : data?.stats.totalPages}
            </div>
          </div>
          <div className="p-3 bg-primary/10 text-primary rounded">
            <HiOutlineDocumentText className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Contact Messages
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold">
                {isLoading ? "—" : data?.stats.totalMessages}
              </span>
              {!isLoading && (data?.stats.unreadMessages || 0) > 0 && (
                <span className="text-xs font-semibold text-destructive">
                  ({data?.stats.unreadMessages} unread)
                </span>
              )}
            </div>
          </div>
          <div className="p-3 bg-primary/10 text-primary rounded">
            <HiOutlineEnvelope className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border rounded p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              System Health
            </p>
            <div className="text-xl font-bold text-success flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-success animate-pulse" />
              <span>{isLoading ? "Checking..." : data?.stats.status}</span>
            </div>
          </div>
          <div className="p-3 bg-success/10 text-success rounded">
            <HiOutlineCheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-base">Apps & Games</h2>
            <Link
              href={`${ADMIN_BASE_PATH}/apps`}
              className="text-xs text-primary hover:underline font-semibold"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Loading apps...
            </div>
          ) : !data?.recentApps || data.recentApps.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No apps in catalog.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.recentApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between px-5 py-3 hover:bg-accent/40 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="font-semibold text-sm truncate">
                      {app.title}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                      <span>
                        {formatPlatformList(platformsOf(app.availability))}
                      </span>
                      <span>•</span>
                      <span className="capitalize">{app.category}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                      app.isActive
                        ? "bg-success/10 text-success"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {app.isActive ? "Active" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-base">Pages CMS</h2>
            <Link
              href={`${ADMIN_BASE_PATH}/pages`}
              className="text-xs text-primary hover:underline font-semibold"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Loading pages...
            </div>
          ) : !data?.recentPages || data.recentPages.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No pages created yet.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.recentPages.map((page) => (
                <Link
                  key={page.slug}
                  href={`${ADMIN_BASE_PATH}/pages/${page.slug}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-accent/40 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="font-semibold text-sm truncate">
                      {page.title}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      /{page.slug}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(page.updatedAt).toLocaleDateString()}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded shadow-xs overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base">Recent Inquiries</h2>
            {!isLoading && (data?.stats.unreadMessages || 0) > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-destructive/10 text-destructive font-semibold">
                {data?.stats.unreadMessages} new
              </span>
            )}
          </div>
          <Link
            href={`${ADMIN_BASE_PATH}/contact-messages`}
            className="text-xs text-primary hover:underline font-semibold"
          >
            Go to inbox
          </Link>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Loading inquiries...
          </div>
        ) : !data?.recentMessages || data.recentMessages.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No messages submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {data.recentMessages.map((msg) => (
              <div
                key={msg.id}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-accent/40 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">
                      {msg.name}
                    </span>
                    {msg.status === "unread" && (
                      <span className="h-2 w-2 rounded-full bg-destructive shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 truncate">
                    {msg.subject || msg.email || "No subject"}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
