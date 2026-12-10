import { itemOgImage } from "@/components/apps/og-image";

// Share card for /apps/{slug} and /games/{slug}. Pages link it with ?v=<last
// edit>, so an edit in the admin changes the URL and previews refresh.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  return itemOgImage(slug);
}
