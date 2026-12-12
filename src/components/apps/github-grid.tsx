import { Tag } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { Item } from "@/types/apps";
import { BadgeRow, StoreBadge } from "./store-badge";

export function hasGithubLinks(app: Item) {
  return Boolean(app.github.sourceUrl || app.github.releasesUrl);
}

/** Source code and release download links on GitHub; only the ones that are set. */
export function GithubGrid({ app }: { app: Item }) {
  const { sourceUrl, releasesUrl } = app.github;
  return (
    <BadgeRow>
      {sourceUrl ? (
        <StoreBadge
          icon={FaGithub}
          caption="View the source on"
          title="GitHub"
          href={sourceUrl}
        />
      ) : null}
      {releasesUrl ? (
        <StoreBadge
          icon={Tag}
          caption="Download from"
          title="GitHub Releases"
          href={releasesUrl}
        />
      ) : null}
    </BadgeRow>
  );
}
