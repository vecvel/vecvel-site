import "server-only";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isDriveConnected, uploadBufferToDrive } from "@/lib/google-drive";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "application/pdf": "pdf",
};

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export class UploadError extends Error {}

async function saveLocally(filename: string, buffer: Buffer): Promise<string> {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), buffer);
  return `/uploads/${filename}`;
}

/**
 * Store an uploaded file and return its public URL.
 * Uses Google Drive when it is connected in the admin site settings, otherwise
 * saves under public/uploads.
 */
export async function storeFile(file: File): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new UploadError(
      "Unsupported file type. Please upload a valid image (PNG, JPG, WebP, SVG, GIF, AVIF) or PDF.",
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new UploadError("File is too large (maximum size is 8MB).");
  }

  const filename = `${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    if (await isDriveConnected()) {
      const driveUrl = await uploadBufferToDrive(filename, file.type, buffer);
      if (driveUrl) return driveUrl;
    }
  } catch (error) {
    console.error(
      "Google Drive upload error, falling back to local storage:",
      error,
    );
  }

  return saveLocally(filename, buffer);
}

export const saveUploadedFile = storeFile;
