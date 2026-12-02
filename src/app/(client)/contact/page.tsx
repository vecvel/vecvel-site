import type { Metadata } from "next";
import ContactPage from "@/components/pages/contact";
import { APP_NAME } from "@/data/constants";
import { getDynamicSiteSettings } from "@/lib/dynamic-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getDynamicSiteSettings();
  const siteName = settings.site_name || APP_NAME;
  return {
    title: `Contact | ${siteName}`,
    description: `Get in touch with the ${siteName} team for support, inquiries, or feedback.`,
  };
}

export default async function Page() {
  const settings = await getDynamicSiteSettings();
  return <ContactPage siteSettings={settings} />;
}
