import { desc } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { pagesContent } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";

export const GET = withAdminAuth(async () => {
  try {
    const pages = await db
      .select()
      .from(pagesContent)
      .orderBy(desc(pagesContent.updatedAt));
    return NextResponse.json(pages);
  } catch (error) {
    console.error("Fetch pages error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
});

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const { slug, title, content, description, metadata } = body;

    if (!slug || !title || !content) {
      return NextResponse.json(
        { message: "Slug, title, and content are required" },
        { status: 400 },
      );
    }

    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-");

    const [newPage] = await db
      .insert(pagesContent)
      .values({
        slug: cleanSlug,
        title,
        content,
        description,
        metadata: metadata || {},
      })
      .returning();

    expireCache("pages");
    return NextResponse.json(newPage, { status: 201 });
  } catch (error: any) {
    console.error("Create page error:", error);
    if (error?.code === "23505") {
      return NextResponse.json(
        { message: "A page with this slug already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
});
