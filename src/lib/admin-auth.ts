import bcrypt from "bcryptjs";
import crypto from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db/client";
import { adminSessions, adminUsers } from "@/db/schema";

export const ADMIN_SESSION_COOKIE = "vecvel_admin_session";

export async function hashAdminPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyAdminPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await db.insert(adminSessions).values({
    token,
    userId,
    expiresAt,
  });

  await db
    .update(adminUsers)
    .set({ lastLogin: new Date() })
    .where(eq(adminUsers.id, userId));

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function getAdminSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return token || null;
}

export async function getCurrentAdminUser() {
  const token = await getAdminSession();
  if (!token) return null;

  try {
    const sessionRecord = await db
      .select({
        session: adminSessions,
        user: {
          id: adminUsers.id,
          email: adminUsers.email,
          name: adminUsers.name,
          role: adminUsers.role,
        },
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
      .where(
        and(
          eq(adminSessions.token, token),
          gt(adminSessions.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (sessionRecord.length === 0) return null;
    return sessionRecord[0].user;
  } catch (error) {
    console.error("Error fetching admin user session:", error);
    return null;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const user = await getCurrentAdminUser();
  return !!user;
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (token) {
    try {
      await db.delete(adminSessions).where(eq(adminSessions.token, token));
    } catch (error) {
      console.error("Error deleting admin session from db:", error);
    }
  }

  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
