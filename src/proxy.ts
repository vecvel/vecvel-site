import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { appsCatalog } from "@/db/schema";

/**
 * Apps live under /apps and games under /games. A slug requested under the wrong
 * section (old links, or an item whose category changed) gets a real 308 here,
 * before rendering, so search engines and store listings follow it. Unknown slugs
 * get a real 404 (the page alone would stream a 200).
 */

const CACHE_MS = 60_000;
let cached: { at: number; categories: Map<string, string> } | null = null;

async function loadCategories() {
  const rows = await db
    .select({ slug: appsCatalog.slug, category: appsCatalog.category })
    .from(appsCatalog)
    .where(eq(appsCatalog.isActive, true));
  cached = {
    at: Date.now(),
    categories: new Map(rows.map((r) => [r.slug.toLowerCase(), r.category])),
  };
  return cached.categories;
}

async function categoryOf(slug: string) {
  const key = slug.toLowerCase();
  if (!cached || Date.now() - cached.at > CACHE_MS)
    return (await loadCategories()).get(key);
  // A slug we have not seen may have just been added in the admin panel.
  if (!cached.categories.has(key) && Date.now() - cached.at > 5_000)
    return (await loadCategories()).get(key);
  return cached.categories.get(key);
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const [, section, slug, ...rest] = pathname.split("/");

  // Games used to be listed at /apps?type=game.
  if (!slug) {
    if (section === "apps" && searchParams.get("type") === "game") {
      const url = request.nextUrl.clone();
      url.pathname = "/games";
      url.searchParams.delete("type");
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }

  try {
    const category = await categoryOf(slug);
    if (!category) {
      // Unknown slug: render the not-found page with a real 404 status.
      return NextResponse.rewrite(new URL("/404", request.url), {
        status: 404,
      });
    }
    const expected = category === "game" ? "games" : "apps";
    if (expected !== section) {
      const url = request.nextUrl.clone();
      url.pathname = ["", expected, slug, ...rest].join("/");
      return NextResponse.redirect(url, 308);
    }
  } catch (error) {
    // The page itself still redirects or shows not-found if the lookup fails.
    console.error("Category lookup failed:", error);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/apps", "/apps/:slug/:path*", "/games/:slug/:path*"],
};
