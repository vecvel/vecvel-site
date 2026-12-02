import { type NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/admin-middleware";
import {
  disconnectDrive,
  getSetting,
  isDriveConnected,
} from "@/lib/google-drive";

export const GET = withAdminAuth(async (_request: NextRequest) => {
  try {
    const [connected, folderId, clientId] = await Promise.all([
      isDriveConnected(),
      getSetting("GOOGLE_DRIVE_FOLDER_ID"),
      getSetting("GOOGLE_CLIENT_ID"),
    ]);

    return NextResponse.json({
      isDriveConnected: connected,
      folderId: folderId || null,
      hasCredentials: Boolean(clientId),
    });
  } catch (error) {
    console.error("Check storage status error:", error);
    return NextResponse.json(
      { message: "Error checking storage status" },
      { status: 500 },
    );
  }
});

export const POST = withAdminAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();
    if (body.action === "disconnect") {
      await disconnectDrive();
      return NextResponse.json({
        success: true,
        message: "Google Drive disconnected",
      });
    }
    return NextResponse.json({ message: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Storage action error:", error);
    return NextResponse.json(
      { message: "Error executing storage action" },
      { status: 500 },
    );
  }
});
