import "server-only";

import { eq } from "drizzle-orm";
import { google } from "googleapis";
import { Readable } from "stream";
import { db } from "@/db/client";
import { siteSettings } from "@/db/schema";
import { expireCache } from "@/lib/cache-tags";

type OAuth2Client = InstanceType<typeof google.auth.OAuth2>;

export async function getSetting(key: string): Promise<string | null> {
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, key));
  const value = rows[0]?.value?.trim();
  return value || null;
}

export async function saveSetting(
  key: string,
  value: string,
  description?: string,
): Promise<void> {
  const existing = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, key));
  if (existing.length > 0) {
    await db
      .update(siteSettings)
      .set({ value, updatedAt: new Date() })
      .where(eq(siteSettings.key, key));
  } else {
    await db.insert(siteSettings).values({
      key,
      value,
      description: description || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  expireCache("site-settings");
}

export async function deleteSetting(key: string): Promise<void> {
  await db.delete(siteSettings).where(eq(siteSettings.key, key));
  expireCache("site-settings");
}

export async function getOAuth2Client(): Promise<OAuth2Client | null> {
  const [clientId, clientSecret, redirectUri, refreshToken] = await Promise.all(
    [
      getSetting("GOOGLE_CLIENT_ID"),
      getSetting("GOOGLE_CLIENT_SECRET"),
      getSetting("GOOGLE_REDIRECT_URI"),
      getSetting("GOOGLE_REFRESH_TOKEN"),
    ],
  );

  if (!clientId || !clientSecret || !redirectUri) {
    return null;
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  if (refreshToken) {
    oauth2.setCredentials({ refresh_token: refreshToken });
  }
  return oauth2;
}

/** True only when credentials AND a refresh token are stored (i.e. Drive is connected). */
export async function isDriveConnected(): Promise<boolean> {
  const [client, refreshToken] = await Promise.all([
    getOAuth2Client(),
    getSetting("GOOGLE_REFRESH_TOKEN"),
  ]);
  return Boolean(client && refreshToken);
}

export async function getDriveService() {
  const client = await getOAuth2Client();
  if (!client) {
    throw new Error("Google Drive credentials not configured");
  }
  return google.drive({ version: "v3", auth: client });
}

export async function getOrCreateStorageFolder(drive: any): Promise<string> {
  // Reuse the folder ID saved in site settings.
  const storedFolderId = await getSetting("GOOGLE_DRIVE_FOLDER_ID");
  if (storedFolderId) {
    try {
      const folder = await drive.files.get({
        fileId: storedFolderId,
        fields: "id, name, trashed",
      });
      if (folder.data && !folder.data.trashed) {
        return storedFolderId;
      }
    } catch (e) {
      console.warn(
        "Stored Google Drive folder not accessible, will search/recreate:",
        e,
      );
    }
  }

  // Otherwise look for an existing "vecvel-storage" folder.
  try {
    const response = await drive.files.list({
      q: "mimeType = 'application/vnd.google-apps.folder' and name = 'vecvel-storage' and trashed = false",
      spaces: "drive",
      fields: "files(id, name)",
      pageSize: 1,
    });
    const files = response.data.files;
    if (files && files.length > 0) {
      const folderId = files[0].id;
      await saveSetting(
        "GOOGLE_DRIVE_FOLDER_ID",
        folderId,
        "Google Drive folder ID for uploads",
      );
      return folderId;
    }
  } catch (e) {
    console.error("Error searching for folder on Google Drive:", e);
  }

  // Not found, so create it.
  try {
    const fileMetadata = {
      name: "vecvel-storage",
      mimeType: "application/vnd.google-apps.folder",
    };
    const folder = await drive.files.create({
      requestBody: fileMetadata,
      fields: "id",
    });
    const folderId = folder.data.id;
    if (folderId) {
      await saveSetting(
        "GOOGLE_DRIVE_FOLDER_ID",
        folderId,
        "Google Drive folder ID for uploads",
      );
      return folderId;
    }
  } catch (e) {
    console.error("Error creating folder on Google Drive:", e);
  }

  return "root";
}

/**
 * Upload a buffer to Google Drive, make it link-readable, and return a
 * hotlinkable public URL. Returns null when Drive is not connected.
 */
export async function uploadBufferToDrive(
  filename: string,
  mimeType: string,
  buffer: Buffer,
): Promise<string | null> {
  if (!(await isDriveConnected())) return null;

  const drive = await getDriveService();
  const folderId = await getOrCreateStorageFolder(drive);

  const response = await drive.files.create({
    requestBody: {
      name: filename,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: Readable.from(buffer),
    },
    fields: "id",
  });

  const fileId = response.data.id;
  if (!fileId) return null;

  await drive.permissions.create({
    fileId,
    requestBody: { role: "reader", type: "anyone" },
  });

  // lh3.googleusercontent.com serves Drive images directly for reliable hotlinking;
  // non-image files use the direct-view endpoint.
  return mimeType.startsWith("image/")
    ? `https://lh3.googleusercontent.com/d/${fileId}`
    : `https://drive.google.com/uc?export=view&id=${fileId}`;
}

export async function deleteFromDrive(fileId: string): Promise<boolean> {
  try {
    const drive = await getDriveService();
    await drive.files.delete({ fileId });
    return true;
  } catch (error) {
    console.error("Error deleting from Google Drive:", error);
    return false;
  }
}

export async function getGoogleAuthUrl(): Promise<string | null> {
  const client = await getOAuth2Client();
  if (!client) return null;

  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/drive.file"],
  });
}

export async function disconnectDrive(): Promise<void> {
  await deleteSetting("GOOGLE_REFRESH_TOKEN");
}
