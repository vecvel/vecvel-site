import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { appsCatalog, contactMessages, pagesContent } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";

export const GET = withAdminAuth(async () => {
  try {
    const [appsCount] = await db.select({ total: count() }).from(appsCatalog);
    const [pagesCount] = await db.select({ total: count() }).from(pagesContent);
    const [totalMessages] = await db
      .select({ total: count() })
      .from(contactMessages);
    const [unreadMessages] = await db
      .select({ total: count() })
      .from(contactMessages)
      .where(eq(contactMessages.status, "unread"));

    const recentApps = await db
      .select({
        id: appsCatalog.id,
        slug: appsCatalog.slug,
        title: appsCatalog.title,
        availability: appsCatalog.availability,
        category: appsCatalog.category,
        isActive: appsCatalog.isActive,
        updatedAt: appsCatalog.updatedAt,
      })
      .from(appsCatalog)
      .limit(5);

    const recentPages = await db
      .select({
        id: pagesContent.id,
        slug: pagesContent.slug,
        title: pagesContent.title,
        updatedAt: pagesContent.updatedAt,
      })
      .from(pagesContent)
      .limit(5);

    const recentMessages = await db
      .select({
        id: contactMessages.id,
        name: contactMessages.name,
        email: contactMessages.email,
        subject: contactMessages.subject,
        status: contactMessages.status,
        createdAt: contactMessages.createdAt,
      })
      .from(contactMessages)
      .limit(5);

    return NextResponse.json({
      stats: {
        totalApps: Number(appsCount?.total || 0),
        totalPages: Number(pagesCount?.total || 0),
        totalMessages: Number(totalMessages?.total || 0),
        unreadMessages: Number(unreadMessages?.total || 0),
        status: "Active",
      },
      recentApps,
      recentPages,
      recentMessages,
    });
  } catch (error) {
    console.error("Stats fetch error:", error);
    return NextResponse.json(
      { message: "Error retrieving statistics" },
      { status: 500 },
    );
  }
});
