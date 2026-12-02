import { AppLayout } from "@/components/common/app-layout";
import { getCatalogCounts } from "@/lib/dynamic-data";

export default async function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const counts = await getCatalogCounts();
  return <AppLayout counts={counts}>{children}</AppLayout>;
}
