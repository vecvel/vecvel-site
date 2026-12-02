import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin-auth";
import { withAdminAuth } from "@/lib/admin-middleware";

export const POST = withAdminAuth(
  async (request: NextRequest, _context, admin) => {
    try {
      const { currentPassword, newPassword } = await request.json();

      if (!currentPassword || !newPassword) {
        return NextResponse.json(
          { message: "Current password and new password are required" },
          { status: 400 },
        );
      }

      if (newPassword.length < 8) {
        return NextResponse.json(
          { message: "New password must be at least 8 characters long" },
          { status: 400 },
        );
      }

      const [user] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, admin.id))
        .limit(1);

      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 },
        );
      }

      const isMatch = await verifyAdminPassword(
        currentPassword,
        user.passwordHash,
      );
      if (!isMatch) {
        return NextResponse.json(
          { message: "Incorrect current password" },
          { status: 400 },
        );
      }

      const newHash = await hashAdminPassword(newPassword);
      await db
        .update(adminUsers)
        .set({ passwordHash: newHash, updatedAt: new Date() })
        .where(eq(adminUsers.id, admin.id));

      return NextResponse.json({
        success: true,
        message: "Password updated successfully",
      });
    } catch (error) {
      console.error("Password change error:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  },
);
