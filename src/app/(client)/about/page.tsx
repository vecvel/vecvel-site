import type { Metadata } from "next";
import AboutPage from "@/components/pages/about";
import { APP_NAME } from "@/data/constants";
import { getDynamicPageContent } from "@/lib/dynamic-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: `About | ${APP_NAME}`,
  description: `Learn more about ${APP_NAME} and our mission to build privacy-focused, simple apps that work perfectly for everyone, everywhere.`,
};

export default async function Page() {
  const pageData = await getDynamicPageContent("about");
  return <AboutPage dynamicData={pageData} />;
}
