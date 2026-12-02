"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HiOutlineLockClosed } from "react-icons/hi2";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        router.push(ADMIN_BASE_PATH);
      } else {
        const data = await response.json();
        setError(data.message || "Invalid credentials");
      }
    } catch {
      setError("An error occurred while connecting. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded bg-primary/10 overflow-hidden shadow-xs">
            <Image
              src="/logo.png"
              alt="Vecvel Logo"
              width={64}
              height={64}
              className="h-11 w-11 object-contain"
              priority
            />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Vecvel Admin
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to access your content management system
          </p>
        </div>

        <div className="rounded border border-border bg-card p-8 shadow-sm">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2"
              >
                Admin Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input transition-all placeholder:text-muted-foreground/60"
                placeholder="you@vecvel.com"
                disabled={isLoading}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input transition-all placeholder:text-muted-foreground/60"
                placeholder="••••••••••••"
                disabled={isLoading}
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="p-3 text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs"
            >
              <HiOutlineLockClosed className="h-4 w-4" />
              <span>{isLoading ? "Authenticating..." : "Sign In"}</span>
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Protected Area • Search engine indexing disallowed
        </p>
      </div>
    </main>
  );
}
