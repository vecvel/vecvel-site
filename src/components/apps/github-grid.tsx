import { Tag } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { Item } from "@/types/apps";
import { LinkTile, TileGrid } from "./link-tile";

export function hasGithubLinks(app: Item) {
  return Boolean(app.github.sourceUrl || app.github.releasesUrl);
}

/** Source code and release download links on GitHub; only the ones that are set. */
export function GithubGrid({ app }: { app: Item }) {
  const { sourceUrl, releasesUrl } = app.github;
  return (
    <TileGrid>
      {sourceUrl ? (
        <LinkTile
          icon={FaGithub}
          label="Source code"
          href={sourceUrl}
          action="View on GitHub"
          shortAction="View"
        />
      ) : null}
      {releasesUrl ? (
        <LinkTile
          icon={Tag}
          label="Releases"
          href={releasesUrl}
          action="Download release"
          shortAction="Download"
        />
      ) : null}
    </TileGrid>
  );
}
