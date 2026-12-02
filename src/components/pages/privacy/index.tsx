"use client";

import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME } from "@/data/constants";

export default function PrivacyPage({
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

  const title = dynamicData?.title || "Privacy Policy";
  const content =
    dynamicData?.content ||
    `## 1. Introduction\nAt **${APP_NAME}**, one of our main priorities is the privacy of our visitors. All of our applications operate on local-first processing, ensuring your data never leaves your device without explicit consent.\n\n## 2. Contact\nFor questions regarding this policy, contact our team at support@vecvel.com.`;

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pt-6 pb-12">
      <div className="mb-8">
        <h1 className="text-xl sm:text-4xl font-extrabold font-display">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Last Updated: {lastUpdated}
        </p>
      </div>

      <Card className="border border-primary/10 bg-card/65 backdrop-blur-md rounded">
        <CardContent className="p-6 sm:p-10">
          <MarkdownRenderer content={content} />
        </CardContent>
      </Card>
    </div>
  );
}
