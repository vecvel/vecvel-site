"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { AppForm, type AppFormData } from "@/components/admin/app-form";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

export default function EditAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [app, setApp] = useState<AppFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchApp() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/apps/${id}`);
        if (!res.ok) {
          throw new Error("App or game not found");
        }
        const data = await res.json();
        setApp({
          slug: data.slug || "",
          title: data.title || "",
          description: data.description || "",
          longDescription: data.longDescription || "",
          availability: data.availability || {},
          github: data.github || {},
          toneOverride: data.toneOverride || "",
          detectedTone: data.tone || "",
          category: data.category || "app",
          version: data.version || "1.0.0",
          versionMode: data.versionMode || "public",
          icon: data.icon || "/placeholder.svg",
          buttonText: data.buttonText || "Install",
          sortOrder: data.sortOrder || 0,
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          privacyPolicy: data.privacyPolicy || "",
          termsOfService: data.termsOfService || "",
          supportEmail: data.supportEmail || "",
          operatingSystem: data.operatingSystem || "",
          applicationCategory: data.applicationCategory || "",
        });
      } catch (err: any) {
        setError(err.message || "Error loading app details");
      } finally {
        setIsLoading(false);
      }
    }

    fetchApp();
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="mt-4 text-sm text-muted-foreground">
          Loading app/game configuration...
        </p>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <div className="rounded border border-destructive/20 bg-destructive/10 p-6 text-center space-y-3">
          <HiOutlineExclamationCircle className="h-8 w-8 text-destructive mx-auto" />
          <h2 className="text-base font-bold text-destructive">
            Failed to Load
          </h2>
          <p className="text-sm text-muted-foreground">
            {error || "App record could not be found."}
          </p>
          <div className="pt-2">
            <Link
              href={`${ADMIN_BASE_PATH}/apps`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <HiOutlineArrowLeft className="h-4 w-4" />
              <span>Back to Catalog</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <AppForm mode="edit" appId={id} initialData={app} />
    </div>
  );
}
