import { type NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/admin-middleware";
import { getGoogleAuthUrl } from "@/lib/google-drive";

async function handler(_request: NextRequest) {
  try {
    const authUrl = await getGoogleAuthUrl();

    if (!authUrl) {
      return NextResponse.json(
        {
          message:
            "Google credentials not configured. Please enter Client ID, Client Secret, and Redirect URI first.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json({ authUrl });
  } catch (error) {
    console.error("Google auth URL error:", error);
    return NextResponse.json(
      { message: "Internal server error while generating Google auth URL" },
      { status: 500 },
    );
  }
}

export const GET = withAdminAuth(handler);
