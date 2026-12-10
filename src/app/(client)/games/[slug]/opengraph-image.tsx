import { itemOgImage } from "@/components/apps/og-image";

export const alt = "Vecvel game preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return itemOgImage(slug);
}
