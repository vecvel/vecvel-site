"use client";

import { PageHeader } from "@/components/apps/page-header";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME } from "@/data/constants";

export default function TermsPage({
  dynamicData,
}: {
  dynamicData?: {
    title?: string;
    content?: string;
    description?: string | null;
    updatedAt?: any;
  } | null;
}) {
  const lastUpdated = dynamicData?.updatedAt
    ? new Date(dynamicData.updatedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

  const title = dynamicData?.title || "Terms of Service";
  const content =
    dynamicData?.content ||
    `## 1. Agreement to Terms\nBy accessing our applications and website at **https://vecvel.com**, you agree to be bound by these terms.\n\n## 2. Use License\nPermission is granted to use our software for personal, non-commercial utility.\n\n## 3. Contact\nFor questions, contact support@vecvel.com.`;

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-8 pb-12">
      <PageHeader title={title} description={`Last updated ${lastUpdated}`} />

      <Card>
        <CardContent className="p-6 sm:p-10">
          <MarkdownRenderer content={content} />
        </CardContent>
      </Card>
    </div>
  );
}
