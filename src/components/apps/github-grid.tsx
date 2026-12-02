import { Tag } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { Item } from "@/types/apps";
import { LinkTile, TileGrid } from "./link-tile";

/** Source code and release download links on GitHub. */
export function GithubGrid({ app }: { app: Item }) {
  const { sourceUrl, releasesUrl } = app.github;
  return (
    <TileGrid>
      <LinkTile
        icon={FaGithub}
        label="Source code"
        href={sourceUrl || undefined}
        action="View on GitHub"
        shortAction="View"
        emptyText="Not available"
        dimmed={!sourceUrl}
      />
      <LinkTile
        icon={Tag}
        label="Releases"
        href={releasesUrl || undefined}
        action="Download release"
        shortAction="Download"
        emptyText="Not available"
        dimmed={!releasesUrl}
      />
    </TileGrid>
  );
}
