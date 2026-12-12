"use client";

import { marked } from "marked";
import { useMemo } from "react";

/**
 * Text styles for formatted content on the public site. The admin editor uses
 * the same classes, so what is written there looks the same when published.
 */
export const PROSE_CLASS = `prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed font-sans
        prose-headings:text-foreground prose-headings:font-bold prose-headings:tracking-tight
        prose-h1:text-2xl prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
        prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-6 prose-h3:mb-2
        prose-p:text-sm prose-p:leading-relaxed prose-p:my-3
        prose-ul:text-sm prose-ul:my-3 prose-ul:space-y-1.5
        prose-ol:text-sm prose-ol:my-3 prose-ol:space-y-1.5
        prose-li:text-muted-foreground
        prose-strong:text-foreground prose-strong:font-semibold
        prose-blockquote:border-l-2 prose-blockquote:border-primary/40 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-muted-foreground
        prose-img:rounded prose-img:max-h-96 prose-img:object-contain prose-img:my-4 prose-img:border prose-img:border-border/60
        prose-code:text-xs prose-code:bg-muted/70 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-sans
        prose-pre:bg-muted/60 prose-pre:border prose-pre:border-border prose-pre:rounded prose-pre:p-3
        prose-hr:my-6 prose-hr:border-border
        prose-a:text-primary prose-a:underline hover:prose-a:text-primary/80
        [&>:first-child]:mt-0 [&>:last-child]:mb-0`;

/** Content saved by the rich text editor is HTML; older content is markdown. */
export function isHtmlContent(content: string) {
  return (
    /^\s*<[a-z!]/i.test(content) ||
    /<\/(p|div|h[1-6]|ul|ol|blockquote|table)>|<br\s*\/?>/i.test(content)
  );
}

/** HTML for content that may be markdown or HTML. */
export function contentToHtml(content: string) {
  if (!content) return "";
  if (isHtmlContent(content)) return content;
  try {
    return marked.parse(content, { gfm: true, breaks: true }) as string;
  } catch {
    return content;
  }
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  // Editor HTML is shown as written; markdown is converted first.
  const html = useMemo(() => contentToHtml(content), [content]);

  return (
    <div
      className={`${PROSE_CLASS} ${className}`}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: content is written by admins in the CMS
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
