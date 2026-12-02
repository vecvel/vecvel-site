"use client";

import {
  ArrowRight,
  Check,
  Gamepad2,
  LayoutGrid,
  Smartphone,
} from "lucide-react";
import Link from "next/link";
import { AppGrid } from "@/components/apps/app-card";
import { SectionHeader } from "@/components/apps/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { APP_NAME, APP_SUB_TAGLINE, APP_TAGLINE } from "@/data/constants";
import type { CatalogCounts } from "@/lib/dynamic-data";
import { PLATFORM_LIST, type PlatformKey } from "@/lib/platforms";
import { CATEGORY_LABEL, type Item, listPath } from "@/types/apps";

interface HomeProps {
  siteSettings?: Record<string, string>;
  featuredApps?: Item[];
  counts: CatalogCounts;
}

const Index = ({ siteSettings = {}, featuredApps = [], counts }: HomeProps) => {
  const sortedFeaturedApps = [...featuredApps].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  );
  const tagline =
    siteSettings.site_tagline || siteSettings.app_tagline || APP_TAGLINE;
  const subTagline =
    siteSettings.site_sub_tagline ||
    siteSettings.app_sub_tagline ||
    APP_SUB_TAGLINE;
  const appName = siteSettings.site_name || APP_NAME;

  const trustHeading = siteSettings.home_trust_heading || "We Build for You.";
  const trustHeadingHighlight =
    siteSettings.home_trust_heading_highlight || "Everywhere.";
  const trustDescription =
    siteSettings.home_trust_description ||
    `At ${appName}, we are committed to making clean, useful apps and games that anyone can use easily, anywhere. Whether you're on Web, Android, iOS, or Desktop, we've got you covered.`;

  const featuresList = siteSettings.home_features_list
    ? siteSettings.home_features_list
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
    : [
        "Intuitive & easy to use.",
        "Privacy-focused approach.",
        "Optimized & lightweight applications.",
      ];

  const promoTag = siteSettings.home_promo_tag || "Available Now";
  const promoTitle = siteSettings.home_promo_title || `${appName} for Everyone`;
  const promoDescription =
    siteSettings.home_promo_description ||
    "Explore our collection of apps and games today.";

  const platformDefaults: Record<PlatformKey, string> = {
    android: "Native Android apps and games built for speed.",
    ios: "Clean, carefully designed apps for iPhone and iPad.",
    macos: "Desktop apps that feel at home on the Mac.",
    windows: "Reliable desktop apps for Windows PCs.",
    linux: "Lightweight desktop apps for Linux.",
    web: "Apps you can open right away in any browser.",
  };
  const totalFor = (key: PlatformKey) =>
    counts.app.platforms[key] + counts.game.platforms[key];
  const livePlatforms = PLATFORM_LIST.filter((p) => totalFor(p.key) > 0);
  // Hero icons go to the platform's apps, or to its games when it only has games.
  const platformHref = (key: PlatformKey) =>
    listPath(counts.app.platforms[key] > 0 ? "app" : "game", key);
  // Each platform card links to its apps and its games separately.
  const platformLinks = (key: PlatformKey) =>
    (["app", "game"] as const)
      .map((category) => ({ category, count: counts[category].platforms[key] }))
      .filter(({ count }) => count > 0);
  const describe = (key: PlatformKey) =>
    siteSettings[`home_${key}_description`] ||
    siteSettings[`${key}_page_subtitle`] ||
    platformDefaults[key];

  return (
    <div className="max-w-full mx-auto space-y-16 pt-4 pb-12 lg:pt-8 animate-fade-in">
      <section>
        <div className="hero-surface relative w-full overflow-hidden rounded-md p-7 sm:p-12 flex flex-col justify-between">
          <div className="relative z-10 space-y-6">
            <div className="space-y-3 pt-1">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display leading-[1.08] text-balance">
                {tagline}
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg lg:text-xl font-medium max-w-3xl leading-relaxed">
                {subTagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="rounded-sm font-semibold gap-2 shadow-xs text-sm sm:text-base px-5 py-2.5"
              >
                <Link href="#products">
                  <span>Explore Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-sm font-semibold text-sm sm:text-base px-5 py-2.5 border-0 bg-background/70"
              >
                <Link href="/contact">Contact Team</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="rounded-sm text-xs text-muted-foreground hover:text-foreground h-9"
              >
                <Link href="/about">About Vecvel →</Link>
              </Button>
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-10 border-t border-border/40 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="whitespace-nowrap text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Available On
              </span>
              <div className="flex items-center gap-1.5">
                {livePlatforms.map(({ key, label, icon: Icon }) => (
                  <Link
                    key={key}
                    href={platformHref(key)}
                    className="p-1.5 rounded-sm bg-surface text-muted-foreground"
                    title={`${label} apps`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="sr-only">{label} apps</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {sortedFeaturedApps.length > 0 && (
        <section id="featured" className="space-y-4 scroll-mt-24">
          <SectionHeader
            title="Featured apps and games"
            action={
              <Link
                href={listPath("app")}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-primary"
              >
                Explore all
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
          <AppGrid apps={sortedFeaturedApps.slice(0, 6)} />
        </section>
      )}

      {livePlatforms.length > 0 && (
        <section id="products" className="space-y-4 scroll-mt-24">
          <SectionHeader title="Our platforms" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {livePlatforms.map(({ key, label, icon: Icon }) => (
              <div
                key={key}
                className="flex h-full flex-col gap-3 rounded-md bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-surface-field">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-semibold">{label}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {describe(key)}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                  {platformLinks(key).map(({ category, count }) => {
                    const CategoryIcon =
                      category === "game" ? Gamepad2 : LayoutGrid;
                    return (
                      <Link
                        key={category}
                        href={listPath(category, key)}
                        className="inline-flex h-9 items-center gap-2 rounded-sm bg-surface-field px-3 text-xs font-medium"
                      >
                        <CategoryIcon className="h-3.5 w-3.5" />
                        {CATEGORY_LABEL[category].title}
                        <span className="text-muted-foreground">{count}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="border border-primary/10 bg-card/65 backdrop-blur-md rounded p-8 lg:p-12 relative overflow-hidden">
        <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <h2 className="text-3xl font-extrabold font-display leading-tight">
              {trustHeading} <br />
              <span className="text-primary">{trustHeadingHighlight}</span>
            </h2>
            <p className="text-muted-foreground text-lg font-medium leading-relaxed">
              {trustDescription}
            </p>
            <ul className="space-y-4">
              {featuresList.map((text, i) => (
                <li key={i} className="flex items-start gap-3 font-semibold">
                  <div className="w-5 h-5 mt-0.5 rounded bg-primary/20 text-primary flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <Card className="border border-primary/10 bg-card/65 backdrop-blur-md rounded overflow-hidden">
              <CardHeader className="p-0">
                <div className="bg-primary/5 p-8 border-b">
                  <Smartphone className="w-12 h-12 text-primary mx-auto" />
                </div>
                <div className="p-6 text-center space-y-2">
                  <p className="text-xs font-bold uppercase text-primary tracking-widest">
                    {promoTag}
                  </p>
                  <h3 className="text-xl font-bold">{promoTitle}</h3>
                  <p className="text-sm text-muted-foreground">
                    {promoDescription}
                  </p>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
