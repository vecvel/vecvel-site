import type { CSSProperties } from "react";
import { toneStyle } from "@/lib/tone";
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
      {/* Same colour as the app's card, taken from its icon. */}
      <section
        className="tone-card space-y-6 rounded-md p-5 sm:p-8"
        style={toneStyle(app.tone) as CSSProperties}
      >
        <div className="flex flex-col gap-4">
          <AppIcon src={app.icon} title={app.title} size="lg" priority />
          <div className="min-w-0 space-y-2">
            <AppBadges app={app} onTone />
            <h1 className="text-3xl font-bold tracking-tight">{app.title}</h1>
            <p className="tone-sub max-w-3xl text-base">{app.description}</p>
          </div>
        </div>

        {app.platforms.length > 0 ? (
          <div className="space-y-2">
            <h2 className="tone-sub text-xs font-medium">Available on</h2>
            <PlatformGrid app={app} />
          </div>
        ) : null}

        {hasGithubLinks(app) ? (
          <div className="space-y-2">
            <h2 className="tone-sub text-xs font-medium">GitHub</h2>
            <GithubGrid app={app} />
          </div>
        ) : null}

        <AppLegalLinks item={app} onTone />
      </section>

      <BetaSteps app={app} />

      {app.longDescription ? (
        <section className="tone-card tone-surface space-y-4 rounded-md p-5 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">
            About {app.title}
          </h2>
          <AppLongDescription content={app.longDescription} />
        </section>
      ) : null}
    </div>
  );
}
