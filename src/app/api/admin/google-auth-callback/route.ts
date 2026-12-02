import { eq } from "drizzle-orm";
import { google } from "googleapis";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { siteSettings } from "@/db/schema";
import { ADMIN_BASE_PATH } from "@/lib/admin-constants";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
      console.error("Google OAuth error from Google:", error);
      return NextResponse.redirect(
        new URL(
          `${ADMIN_BASE_PATH}/site-settings?google_error=${encodeURIComponent(error)}`,
          request.url,
        ),
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL(
          `${ADMIN_BASE_PATH}/site-settings?google_error=missing_code`,
          request.url,
        ),
      );
    }

    const [clientIdRow, clientSecretRow, redirectUriRow] = await Promise.all([
      db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "GOOGLE_CLIENT_ID")),
      db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "GOOGLE_CLIENT_SECRET")),
      db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "GOOGLE_REDIRECT_URI")),
    ]);

    const clientId = clientIdRow[0]?.value?.trim();
    const clientSecret = clientSecretRow[0]?.value?.trim();
    const redirectUri = redirectUriRow[0]?.value?.trim();

    if (!clientId || !clientSecret || !redirectUri) {
      return NextResponse.redirect(
        new URL(
          `${ADMIN_BASE_PATH}/site-settings?google_error=unconfigured_credentials`,
          request.url,
        ),
      );
    }

    const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    const { tokens } = await oauth2.getToken(code);

    if (tokens.refresh_token) {
      const existing = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "GOOGLE_REFRESH_TOKEN"));

      if (existing.length > 0) {
        await db
          .update(siteSettings)
          .set({ value: tokens.refresh_token, updatedAt: new Date() })
          .where(eq(siteSettings.key, "GOOGLE_REFRESH_TOKEN"));
      } else {
        await db.insert(siteSettings).values({
          key: "GOOGLE_REFRESH_TOKEN",
          value: tokens.refresh_token,
          description: "Google Drive refresh token for media uploads",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      return NextResponse.redirect(
        new URL(
          `${ADMIN_BASE_PATH}/site-settings?google_connected=true`,
          request.url,
        ),
      );
    }

    // In some cases if consent prompt wasn't forced, refresh_token might be absent if already granted previously
    return NextResponse.redirect(
      new URL(
        `${ADMIN_BASE_PATH}/site-settings?google_connected=true`,
        request.url,
      ),
    );
  } catch (err: any) {
    console.error("Google auth callback error:", err);
    return NextResponse.redirect(
      new URL(
        `${ADMIN_BASE_PATH}/site-settings?google_error=${encodeURIComponent(err.message || "auth_failed")}`,
        request.url,
      ),
    );
  }
}
