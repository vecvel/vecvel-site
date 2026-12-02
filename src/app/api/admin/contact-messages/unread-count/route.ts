import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";

export const GET = withAdminAuth(async () => {
  try {
    const [result] = await db
      .select({ total: count() })
      .from(contactMessages)
      .where(eq(contactMessages.status, "unread"));

    return NextResponse.json({ count: Number(result?.total || 0) });
  } catch (error) {
    console.error("Error fetching unread count:", error);
    return NextResponse.json({ count: 0 });
  }
});
