import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { appsCatalog } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const items = body.items;

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { message: "Invalid payload: items array required" },
        { status: 400 },
      );
    }

    await Promise.all(
      items.map((item: { id: string; sortOrder: number }) =>
        db
          .update(appsCatalog)
          .set({
            sortOrder: item.sortOrder,
            updatedAt: new Date(),
          })
          .where(eq(appsCatalog.id, item.id)),
      ),
    );

    expireCache("catalog");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reorder apps error:", error);
    return NextResponse.json(
      { message: "Error reordering apps" },
      { status: 500 },
    );
  }
});
