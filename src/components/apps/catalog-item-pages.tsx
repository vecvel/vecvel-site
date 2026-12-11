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

// Bump when the share card layout changes, so cached cards are replaced.
const OG_CARD_DESIGN = 2;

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
  // Versioned by the card design and the last edit, so previews refresh after
  // a change in the admin or to the card itself.
  const version = item.updatedAt ? Date.parse(item.updatedAt) : 0;
  const image = {
    url: `/og/${item.slug}?v=${OG_CARD_DESIGN}-${version}`,
    width: 1200,
    height: 630,
    alt: `${item.title} on ${brand}`,
  };
  const shareTitle = sub
    ? `${item.title} - ${SUBPAGE_TITLES[sub]}`
    : item.title;
  const description = sub
    ? sub === "support"
      ? `Support, bug reports and questions for ${item.title}.`
      : `Official ${SUBPAGE_TITLES[sub]} for ${item.title} by ${brand}.`
    : item.description;
  // Setting twitter here also stops X from falling back to the site-wide card.
  const share = {
    openGraph: {
      type: "website" as const,
      url: canonical,
      siteName: brand,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image" as const,
      site: SOCIAL_HANDLE,
      title: shareTitle,
      description,
      images: [image],
    },
  };

  if (sub) {
    return {
      title: `${item.title} - ${SUBPAGE_TITLES[sub]} - ${brand}`,
      description,
      alternates: { canonical },
      ...share,
    };
  }
  return {
    title: `${item.title} for ${formatPlatformList(item.platforms)} - ${brand}`,
    description,
    keywords: item.keywords?.length
      ? item.keywords
      : [item.title.toLowerCase(), brand.toLowerCase()],
    alternates: { canonical },
    ...share,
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
