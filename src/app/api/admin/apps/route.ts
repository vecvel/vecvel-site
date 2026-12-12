import { asc, desc } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { appsCatalog } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";
import {
  platformsOf,
  sanitizeAvailability,
  sanitizeGithub,
} from "@/lib/platforms";
import { isHexColour } from "@/lib/tone";

export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get("platform");
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.toLowerCase().trim();

    let items = await db
      .select()
      .from(appsCatalog)
      .orderBy(asc(appsCatalog.sortOrder), desc(appsCatalog.createdAt));

    if (platform && platform !== "all") {
      items = items.filter(
        (item) =>
          item.availability?.[platform as keyof typeof item.availability] !==
          undefined,
      );
    }

    if (category && category !== "all") {
      items = items.filter((item) => item.category === category);
    }

    if (search) {
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(search) ||
          item.slug.toLowerCase().includes(search) ||
          item.description.toLowerCase().includes(search),
      );
    }

    return NextResponse.json(items);
  } catch (error) {
    console.error("Fetch apps error:", error);
    return NextResponse.json(
      { message: "Error retrieving apps" },
      { status: 500 },
    );
  }
});

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const {
      title,
      slug,
      description,
      longDescription,
      availability: rawAvailability,
      github,
      toneOverride,
      category = "app",
      version,
      versionMode = "public",
      icon,
      buttonText = "Install",
      keywords = [],
      operatingSystem,
      applicationCategory,
      sortOrder = 0,
      isActive = true,
      isFeatured = false,
      privacyPolicy,
      termsOfService,
      supportEmail,
    } = body;

    const availability = sanitizeAvailability(rawAvailability);
    const platformList = platformsOf(availability);

    if (!title || !slug || !description || platformList.length === 0 || !icon) {
      return NextResponse.json(
        {
          message:
            "Title, slug, description, at least one platform, and icon are required.",
        },
        { status: 400 },
      );
    }

    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/^(android|ios|web|desktop)-/, "");

    const [newApp] = await db
      .insert(appsCatalog)
      .values({
        title,
        slug: cleanSlug,
        description,
        longDescription,
        platform: platformList[0],
        platforms: platformList,
        availability,
        github: sanitizeGithub(github),
        toneOverride: isHexColour(toneOverride)
          ? toneOverride.toLowerCase()
          : null,
        category,
        version: version || "1.0.0",
        versionMode,
        icon,
        link: `/apps/${cleanSlug}`,
        buttonText,
        keywords,
        operatingSystem,
        applicationCategory,
        privacyPolicy: privacyPolicy || null,
        termsOfService: termsOfService || null,
        supportEmail: supportEmail || null,
        sortOrder: Number(sortOrder) || 0,
        isActive: Boolean(isActive),
        isFeatured: Boolean(isFeatured),
      })
      .returning();

    expireCache("catalog");
    return NextResponse.json(newApp, { status: 201 });
  } catch (error: any) {
    console.error("Create app error:", error);
    if (error?.code === "23505") {
      return NextResponse.json(
        { message: "An app with this slug already exists." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { message: "Error creating app" },
      { status: 500 },
    );
  }
});
