import type { Metadata } from "next";
import Home from "@/components/pages/home";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TITLE,
  WEB_URL,
} from "@/data/constants";
import {
  getCatalogCounts,
  getDynamicSiteSettings,
  getFeaturedDynamicApps,
} from "@/lib/dynamic-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getDynamicSiteSettings();
  const title = settings.site_title || APP_TITLE;
  const description = settings.site_description || APP_DESCRIPTION;
  const name = settings.site_name || APP_NAME;

  return {
    title,
    applicationName: name,
    description,
    alternates: {
      canonical: WEB_URL,
    },
  };
}

export default async function Page() {
  const [settings, featuredApps, counts] = await Promise.all([
    getDynamicSiteSettings(),
    getFeaturedDynamicApps(),
    getCatalogCounts(),
  ]);

  const name = settings.site_name || APP_NAME;
  const description = settings.site_description || APP_DESCRIPTION;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: WEB_URL,
    description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${WEB_URL}/{search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own data
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Home
        siteSettings={settings}
        featuredApps={featuredApps}
        counts={counts}
      />
    </>
  );
}
