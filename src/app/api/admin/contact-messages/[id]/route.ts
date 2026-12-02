import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";

export const PATCH = withAdminAuth(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      const body = await request.json();
      const { status } = body;

      if (!status || !["read", "unread"].includes(status)) {
        return NextResponse.json(
          { message: "Invalid status" },
          { status: 400 },
        );
      }

      const [updated] = await db
        .update(contactMessages)
        .set({ status })
        .where(eq(contactMessages.id, id))
        .returning();

      if (!updated) {
        return NextResponse.json(
          { message: "Message not found" },
          { status: 404 },
        );
      }

      return NextResponse.json(updated);
    } catch (error) {
      console.error("Update message status error:", error);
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
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      await db.delete(contactMessages).where(eq(contactMessages.id, id));
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Delete message error:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  },
);
