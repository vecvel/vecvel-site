"use client";

import { AppForm } from "@/components/admin/app-form";

export default function NewAppPage() {
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <AppForm mode="create" />
    </div>
  );
}
