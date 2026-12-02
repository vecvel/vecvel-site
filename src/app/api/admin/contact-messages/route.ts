import { desc } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .trim();
}

// GET is protected for admin
export async function GET() {
  try {
    const admin = await getCurrentAdminUser();
    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const messages = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Fetch contact messages error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST is open for visitors submitting contact form (rate limited + sanitized)
export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request.headers);

    // Rate limiting: Max 5 submissions per 10 minutes per IP
    const rateLimit = checkRateLimit(`contact_${clientIp}`, {
      maxRequests: 5,
      windowMs: 10 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      const minutesLeft = Math.ceil(rateLimit.resetTimeMs / 60000);
      return NextResponse.json(
        {
          message: `Too many submissions. Please wait ${minutesLeft} minute(s) before sending another message.`,
        },
        { status: 429 },
      );
    }

    const body = await request.json();
    const {
      name,
      email,
      mobile,
      subject,
      message,
      appName,
      appSlug,
      platform,
    } = body;

    if (
      !name ||
      typeof name !== "string" ||
      !message ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { message: "Name and message are required" },
        { status: 400 },
      );
    }

    const cleanName = sanitizeText(name);
    const cleanMessage = sanitizeText(message);
    const cleanEmail =
      email && typeof email === "string"
        ? sanitizeText(email).toLowerCase()
        : null;
    const cleanMobile =
      mobile && typeof mobile === "string" ? sanitizeText(mobile) : null;
    const cleanSubject =
      subject && typeof subject === "string" ? sanitizeText(subject) : null;
    const cleanAppName =
      appName && typeof appName === "string" ? sanitizeText(appName) : null;
    const cleanAppSlug =
      appSlug && typeof appSlug === "string" ? sanitizeText(appSlug) : null;
    const cleanPlatform =
      platform && typeof platform === "string"
        ? sanitizeText(platform).toLowerCase()
        : null;

    if (cleanName.length < 2 || cleanName.length > 100) {
      return NextResponse.json(
        { message: "Name must be between 2 and 100 characters" },
        { status: 400 },
      );
    }

    if (cleanMessage.length < 5 || cleanMessage.length > 5000) {
      return NextResponse.json(
        { message: "Message must be between 5 and 5,000 characters" },
        { status: 400 },
      );
    }

    if (
      cleanEmail &&
      (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 150)
    ) {
      return NextResponse.json(
        { message: "Please provide a valid email address" },
        { status: 400 },
      );
    }

    if (cleanMobile && cleanMobile.length > 30) {
      return NextResponse.json(
        { message: "Phone number is too long" },
        { status: 400 },
      );
    }

    if (cleanSubject && cleanSubject.length > 150) {
      return NextResponse.json(
        { message: "Subject is too long (max 150 characters)" },
        { status: 400 },
      );
    }

    const [newMessage] = await db
      .insert(contactMessages)
      .values({
        name: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        subject: cleanSubject || "General Inquiry",
        message: cleanMessage,
        status: "unread",
        appName: cleanAppName,
        appSlug: cleanAppSlug,
        platform: cleanPlatform,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        message:
          "Your message has been sent successfully. We will get back to you soon!",
        id: newMessage.id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create contact message error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
