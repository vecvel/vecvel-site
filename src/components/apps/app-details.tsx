import type { Item } from "@/types/apps";
import { AppBadges } from "./app-badges";
import { AppIcon } from "./app-icon";
import { AppLegalLinks } from "./app-legal-links";
import { AppLongDescription } from "./app-long-description";
import { BetaSteps } from "./beta-steps";
import { GithubGrid, hasGithubLinks } from "./github-grid";
import { PlatformGrid } from "./platform-grid";

export function AppDetails({ app }: { app: Item }) {
  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-6 rounded-md bg-surface p-5 sm:p-8">
        <div className="flex flex-col gap-4">
          <AppIcon src={app.icon} title={app.title} size="lg" priority />
          <div className="min-w-0 space-y-2">
            <AppBadges app={app} />
            <h1 className="text-3xl font-bold tracking-tight">{app.title}</h1>
            <p className="max-w-3xl text-base text-muted-foreground">
              {app.description}
            </p>
          </div>
        </div>

        {app.platforms.length > 0 ? (
          <div className="space-y-2">
            <h2 className="text-xs font-medium text-muted-foreground">
              Available on
            </h2>
            <PlatformGrid app={app} />
          </div>
        ) : null}

        {hasGithubLinks(app) ? (
          <div className="space-y-2">
            <h2 className="text-xs font-medium text-muted-foreground">
              GitHub
            </h2>
            <GithubGrid app={app} />
          </div>
        ) : null}

        <AppLegalLinks item={app} onSurface />
      </section>

      <BetaSteps app={app} />

      {app.longDescription ? (
        <section className="space-y-4 rounded-md bg-surface p-5 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">
            About {app.title}
          </h2>
          <AppLongDescription content={app.longDescription} />
        </section>
      ) : null}
    </div>
  );
}
