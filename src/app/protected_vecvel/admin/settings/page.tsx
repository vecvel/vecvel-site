"use client";

import { useState } from "react";
import {
  HiOutlineCheckCircle,
  HiOutlineEyeSlash,
  HiOutlineLockClosed,
  HiOutlineServerStack,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import { toast } from "sonner";

export default function SecuritySettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChanging, setIsChanging] = useState(false);

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }

    setIsChanging(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.message || "Failed to change password");
      }
    } catch {
      toast.error("Error changing password");
    } finally {
      setIsChanging(false);
    }
  }

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Security & Auth Settings
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage credentials, session policies, and verify system protection
          status
        </p>
      </div>

      <div className="bg-card border border-border rounded p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <div className="p-2 rounded bg-success/10 text-success">
            <HiOutlineShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base">
              Search Engine & Crawling Protection
            </h2>
            <p className="text-xs text-muted-foreground">
              Robots indexing status for /protected_vecvel/admin
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded bg-muted/40 border border-border space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
              <HiOutlineCheckCircle className="h-4 w-4" />
              <span>robots.txt</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Disallow: /protected_vecvel/
            </p>
          </div>

          <div className="p-4 rounded bg-muted/40 border border-border space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
              <HiOutlineCheckCircle className="h-4 w-4" />
              <span>Next.js Metadata</span>
            </div>
            <p className="text-xs text-muted-foreground">
              noindex, nofollow, nocache
            </p>
          </div>

          <div className="p-4 rounded bg-muted/40 border border-border space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
              <HiOutlineCheckCircle className="h-4 w-4" />
              <span>GoogleBot Rule</span>
            </div>
            <p className="text-xs text-muted-foreground">
              noimageindex, nosnippet
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <div className="p-2 rounded bg-primary/10 text-primary">
            <HiOutlineServerStack className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base">Database Infrastructure</h2>
            <p className="text-xs text-muted-foreground">
              PostgreSQL Neon Connection
            </p>
          </div>
        </div>

        <div className="p-4 rounded bg-muted/40 border border-border space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">
              ORM Provider:
            </span>
            <span className="font-semibold">Drizzle ORM (node-postgres)</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">Host:</span>
            <span className="font-semibold">Neon Postgres (pooled)</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">SSL Mode:</span>
            <span className="font-semibold text-success">
              verify-full (encrypted)
            </span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <div className="p-2 rounded bg-primary/10 text-primary">
            <HiOutlineLockClosed className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base">Change Admin Password</h2>
            <p className="text-xs text-muted-foreground">
              Update your administrative credentials securely
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              placeholder="••••••••••••"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              New Password (min 8 characters)
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              placeholder="••••••••••••"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isChanging}
            className="px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-xs"
          >
            {isChanging ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
