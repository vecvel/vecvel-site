import type { Metadata } from "next";
import PrivacyPage from "@/components/pages/privacy";
import { APP_NAME } from "@/data/constants";
import { getDynamicPageContent } from "@/lib/dynamic-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: `Privacy Policy | ${APP_NAME}`,
  description:
    "Read our privacy policy to understand how we protect your data.",
};

export default async function Page() {
  const pageData = await getDynamicPageContent("privacy");
  return <PrivacyPage dynamicData={pageData} />;
}
