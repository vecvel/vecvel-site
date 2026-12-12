"use client";

import { AppForm } from "@/components/admin/app-form";

export default function NewAppPage() {
  return (
    <div className="p-6">
      <AppForm mode="create" />
    </div>
  );
}
