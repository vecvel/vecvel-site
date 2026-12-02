import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request.headers);

    // Rate limiting: Max 5 attempts per 15 minutes per IP
    const rateLimit = checkRateLimit(`login_ip_${clientIp}`, {
      maxRequests: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      const minutesLeft = Math.ceil(rateLimit.resetTimeMs / 60000);
      return NextResponse.json(
        {
          message: `Too many login attempts. Please try again in ${minutesLeft} minute(s).`,
        },
        { status: 429 },
      );
    }

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 },
      );
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedPassword = String(password);

    if (
      trimmedEmail.length > 255 ||
      !EMAIL_REGEX.test(trimmedEmail) ||
      trimmedPassword.length < 6 ||
      trimmedPassword.length > 200
    ) {
      return NextResponse.json(
        { message: "Invalid email or password format" },
        { status: 400 },
      );
    }

    const users = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, trimmedEmail))
      .limit(1);

    if (users.length === 0) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 },
      );
    }

    const user = users[0];
    const isValid = await verifyAdminPassword(
      trimmedPassword,
      user.passwordHash,
    );

    if (!isValid) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 },
      );
    }

    await createAdminSession(user.id);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
