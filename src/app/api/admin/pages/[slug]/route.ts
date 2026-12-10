import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { pagesContent } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";

export const GET = withAdminAuth(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ slug: string }> },
  ) => {
    try {
      const { slug } = await params;
      const [page] = await db
        .select()
        .from(pagesContent)
        .where(eq(pagesContent.slug, slug))
        .limit(1);

      if (!page) {
        return NextResponse.json(
          { message: "Page not found" },
          { status: 404 },
        );
      }

      return NextResponse.json(page);
    } catch (error) {
      console.error("Fetch page error:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  },
);

export const PUT = withAdminAuth(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> },
  ) => {
    try {
      const { slug } = await params;
      const body = await request.json();
      const { title, content, description, metadata } = body;

      if (!title || !content) {
        return NextResponse.json(
          { message: "Title and content are required" },
          { status: 400 },
        );
      }

      const [updated] = await db
        .update(pagesContent)
        .set({
          title,
          content,
          description,
          metadata: metadata || {},
          updatedAt: new Date(),
        })
        .where(eq(pagesContent.slug, slug))
        .returning();

      if (!updated) {
        return NextResponse.json(
          { message: "Page not found" },
          { status: 404 },
        );
      }

      expireCache("pages");
      return NextResponse.json(updated);
    } catch (error) {
      console.error("Update page error:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  },
);

export const DELETE = withAdminAuth(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ slug: string }> },
  ) => {
    try {
      const { slug } = await params;
      await db.delete(pagesContent).where(eq(pagesContent.slug, slug));
      expireCache("pages");
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Delete page error:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  },
);
