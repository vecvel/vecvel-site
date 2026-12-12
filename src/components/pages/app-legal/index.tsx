import { AppSubpageHeader } from "@/components/apps/app-subpage-header";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { APP_NAME } from "@/data/constants";
import type { Item } from "@/types/apps";

interface AppLegalPageProps {
  app: Item;
  type: "privacy" | "terms";
  content: string;
  siteSettings?: Record<string, string>;
}

export default function AppLegalPage({
  app,
  type,
  content,
  siteSettings = {},
}: AppLegalPageProps) {
  const brand = siteSettings.site_name || APP_NAME;
  return (
    <div className="space-y-8 pb-12">
      <AppSubpageHeader app={app} page={type} brand={brand} />
      <article className="tone-card tone-surface rounded-md p-5 sm:p-8">
        <MarkdownRenderer content={content} />
      </article>
    </div>
  );
}
