import { AlertCircle, Download, UserCheck, Users } from "lucide-react";
import type { ReactNode } from "react";
import { PLATFORMS, type PlatformKey } from "@/lib/platforms";
import type { Item } from "@/types/apps";

interface Step {
  title: string;
  description: string;
  icon: ReactNode;
  label: string;
  href: string;
}

function stepsFor(app: Item, key: PlatformKey): Step[] {
  const entry = app.availability[key];
  if (!entry?.testerUrl) return [];
  const steps: Step[] = [];
  if (entry.testingGroupUrl) {
    steps.push({
      title: "Join the testers group",
      description: "Google only lets group members opt in to the test.",
      icon: <Users aria-hidden className="h-5 w-5" />,
      label: "Join group",
      href: entry.testingGroupUrl,
    });
  }
  steps.push({
    title: "Become a tester",
    description: "Opt in with the same account you use on your device.",
    icon: <UserCheck aria-hidden className="h-5 w-5" />,
    label: "Become a tester",
    href: entry.testerUrl,
  });
  if (entry.url) {
    steps.push({
      title: "Install the app",
      description: `Download it from ${PLATFORMS[key].storeLabel} once you are in.`,
      icon: <Download aria-hidden className="h-5 w-5" />,
      label: PLATFORMS[key].actionLabel,
      href: entry.url,
    });
  }
  return steps;
}

/** Beta sign-up steps for each platform that has a tester link. Shown only for beta apps. */
export function BetaSteps({ app }: { app: Item }) {
  if (app.versionMode !== "beta") return null;
  const platforms = app.platforms.filter(
    (key) => app.availability[key]?.testerUrl,
  );
  if (platforms.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">Join the beta</h2>
      {platforms.map((key) => {
        const steps = stepsFor(app, key);
        return (
          <div key={key} className="space-y-3">
            {platforms.length > 1 ? (
              <h3 className="text-sm font-medium text-muted-foreground">
                {PLATFORMS[key].label}
              </h3>
            ) : null}
            <ol className="grid gap-3 lg:grid-cols-3">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex flex-col gap-3 rounded-md bg-surface p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-surface-field text-foreground">
                      {step.icon}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Step {index + 1}
                    </span>
                  </div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                  <a
                    href={step.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex h-9 items-center justify-center rounded-sm bg-primary px-3 text-xs font-semibold text-primary-foreground"
                  >
                    {step.label}
                  </a>
                </li>
              ))}
            </ol>
            {key === "android" ? (
              <p className="flex gap-2 rounded-sm bg-warning/10 p-3 text-sm text-amber-800 dark:text-amber-300">
                <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                Use the same Google account for the group, the opt-in page and
                the Play Store on your device. Otherwise the Play Store link can
                show &quot;URL not found&quot;.
              </p>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
