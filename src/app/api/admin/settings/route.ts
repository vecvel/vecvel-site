import { eq, sql } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { siteSettings } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";

export const GET = withAdminAuth(async () => {
  try {
    const settings = await db.select().from(siteSettings);
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Settings fetch error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
});

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();

    if (Array.isArray(body)) {
      for (const item of body) {
        if (!item.key || typeof item.value !== "string") {
          return NextResponse.json(
            { message: "Each item must have a key and string value" },
            { status: 400 },
          );
        }
      }

      await db
        .insert(siteSettings)
        .values(
          body.map((item) => ({
            key: item.key,
            value: item.value,
            description: item.description || null,
            createdAt: new Date(),
            updatedAt: new Date(),
          })),
        )
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: {
            value: sql`EXCLUDED.value`,
            description: sql`COALESCE(EXCLUDED.description, site_settings.description)`,
            updatedAt: new Date(),
          },
        });

      expireCache("site-settings");
      return NextResponse.json({ success: true, count: body.length });
    }

    const { key, value, description } = body;
    if (!key || typeof value !== "string") {
      return NextResponse.json(
        { message: "Key and value are required" },
        { status: 400 },
      );
    }

    const [upserted] = await db
      .insert(siteSettings)
      .values({
        key,
        value,
        description,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value,
          description: description || undefined,
          updatedAt: new Date(),
        },
      })
      .returning();

    expireCache("site-settings");
    return NextResponse.json(upserted);
  } catch (error) {
    console.error("Save settings error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
});
