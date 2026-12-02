import type { Metadata } from "next";
import TermsPage from "@/components/pages/terms";
import { APP_NAME } from "@/data/constants";
import { getDynamicPageContent } from "@/lib/dynamic-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: `Terms of Service | ${APP_NAME}`,
  description: `Read our terms of service to understand the guidelines for using ${APP_NAME}.`,
};

export default async function Page() {
  const pageData = await getDynamicPageContent("terms");
  return <TermsPage dynamicData={pageData} />;
}
