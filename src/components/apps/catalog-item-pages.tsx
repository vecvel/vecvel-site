import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import AppLegalPage from "@/components/pages/app-legal";
import AppSupportPage from "@/components/pages/app-support";
import { APP_NAME, SOCIAL_HANDLE, WEB_URL } from "@/data/constants";
import {
  getAppPrivacyPolicy,
  getAppTermsOfService,
} from "@/lib/app-legal-generator";
import {
  getDynamicAppBySlug,
  getDynamicSiteSettings,
} from "@/lib/dynamic-data";
import { formatPlatformList } from "@/lib/platforms";
import { type AppCategory, type Item, itemPath } from "@/types/apps";
import { AppDetails } from "./app-details";
import type { AppSubpage } from "./app-legal-links";

export type ItemParams = Promise<{ slug: string }>;

const SUBPAGE_TITLES: Record<AppSubpage, string> = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  support: "Support Desk",
};

/** Finds the app or game; one requested under the other section is sent to its real URL. */
async function loadItem(
  category: AppCategory,
  params: ItemParams,
  sub?: AppSubpage,
): Promise<Item> {
  const { slug } = await params;
  const item = await getDynamicAppBySlug(slug);
  if (!item) notFound();
  if (item.category !== category)
    permanentRedirect(`${itemPath(item)}${sub ? `/${sub}` : ""}`);
  return item;
}

export async function itemMetadata(
  params: ItemParams,
  sub?: AppSubpage,
): Promise<Metadata> {
  const { slug } = await params;
  const [item, settings] = await Promise.all([
    getDynamicAppBySlug(slug),
    getDynamicSiteSettings(),
  ]);
  const brand = settings.site_name || APP_NAME;
  if (!item) return { title: `Not found - ${brand}` };

  const canonical = `${itemPath(item)}${sub ? `/${sub}` : ""}`;
  if (sub) {
    return {
      title: `${item.title} - ${SUBPAGE_TITLES[sub]} - ${brand}`,
      description:
        sub === "support"
          ? `Support, bug reports and questions for ${item.title}.`
          : `Official ${SUBPAGE_TITLES[sub]} for ${item.title} by ${brand}.`,
      alternates: { canonical },
    };
  }
  return {
    title: `${item.title} for ${formatPlatformList(item.platforms)} - ${brand}`,
    description: item.description,
    keywords: item.keywords?.length
      ? item.keywords
      : [item.title.toLowerCase(), brand.toLowerCase()],
    alternates: { canonical },
    // The share image comes from opengraph-image.tsx in the route folder.
    // Setting twitter here also stops X from falling back to the site-wide card.
    openGraph: {
      type: "website",
      url: canonical,
      siteName: brand,
      title: item.title,
      description: item.description,
    },
    twitter: {
      card: "summary_large_image",
      site: SOCIAL_HANDLE,
      title: item.title,
      description: item.description,
    },
  };
}

export async function ItemDetailPage({
  category,
  params,
}: {
  category: AppCategory;
  params: ItemParams;
}) {
  const item = await loadItem(category, params);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": item.category === "game" ? "VideoGame" : "SoftwareApplication",
    name: item.title,
    description: item.description,
    url: `${WEB_URL}${itemPath(item)}`,
    image: item.icon.startsWith("http") ? item.icon : `${WEB_URL}${item.icon}`,
    operatingSystem: item.operatingSystem || formatPlatformList(item.platforms),
    applicationCategory: item.applicationCategory || undefined,
    softwareVersion: item.version || undefined,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own data
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AppDetails app={item} />
    </>
  );
}

export async function ItemSubPage({
  category,
  params,
  sub,
}: {
  category: AppCategory;
  params: ItemParams;
  sub: AppSubpage;
}) {
  const [item, settings] = await Promise.all([
    loadItem(category, params, sub),
    getDynamicSiteSettings(),
  ]);
  if (sub === "support")
    return <AppSupportPage app={item} siteSettings={settings} />;
  const content =
    sub === "privacy"
      ? getAppPrivacyPolicy(item, settings)
      : getAppTermsOfService(item, settings);
  return (
    <AppLegalPage
      app={item}
      type={sub}
      content={content}
      siteSettings={settings}
    />
  );
}
