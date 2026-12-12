import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { appsCatalog } from "@/db/schema";
import { withAdminAuth } from "@/lib/admin-middleware";
import { expireCache } from "@/lib/cache-tags";
import {
  platformsOf,
  sanitizeAvailability,
  sanitizeGithub,
} from "@/lib/platforms";
import { isHexColour } from "@/lib/tone";

// Fields the edit form may change. Anything else in the body is ignored.
const EDITABLE = [
  "title",
  "description",
  "longDescription",
  "category",
  "version",
  "versionMode",
  "icon",
  "buttonText",
  "keywords",
  "operatingSystem",
  "applicationCategory",
  "privacyPolicy",
  "termsOfService",
  "supportEmail",
  "sortOrder",
  "isActive",
  "isFeatured",
] as const;

export const GET = withAdminAuth(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      const [app] = await db
        .select()
        .from(appsCatalog)
        .where(eq(appsCatalog.id, id))
        .limit(1);

      if (!app) {
        return NextResponse.json({ message: "App not found" }, { status: 404 });
      }

      return NextResponse.json(app);
    } catch (error) {
      console.error("Fetch app detail error:", error);
      return NextResponse.json(
        { message: "Error retrieving app" },
        { status: 500 },
      );
    }
  },
);

export const PUT = withAdminAuth(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      const body = await request.json();
      const changes: Record<string, unknown> = {};
      for (const key of EDITABLE) {
        if (body[key] !== undefined) changes[key] = body[key];
      }

      if (typeof body.slug === "string" && body.slug.trim()) {
        changes.slug = body.slug.trim().toLowerCase();
        changes.link = `/apps/${changes.slug}`;
      }
      if (body.github !== undefined)
        changes.github = sanitizeGithub(body.github);
      if (body.toneOverride !== undefined)
        changes.toneOverride = isHexColour(body.toneOverride)
          ? body.toneOverride.toLowerCase()
          : null;
      // A new icon gets its card colour read again on the next cache rebuild.
      if (typeof body.icon === "string") {
        const [current] = await db
          .select({ icon: appsCatalog.icon })
          .from(appsCatalog)
          .where(eq(appsCatalog.id, id))
          .limit(1);
        if (current && current.icon !== body.icon) changes.tone = null;
      }
      if (body.availability !== undefined) {
        const availability = sanitizeAvailability(body.availability);
        const platforms = platformsOf(availability);
        if (platforms.length === 0) {
          return NextResponse.json(
            { message: "Select at least one platform." },
            { status: 400 },
          );
        }
        Object.assign(changes, {
          availability,
          platforms,
          platform: platforms[0],
        });
      }

      const [updated] = await db
        .update(appsCatalog)
        .set({
          ...changes,
          updatedAt: new Date(),
        })
        .where(eq(appsCatalog.id, id))
        .returning();

      if (!updated) {
        return NextResponse.json({ message: "App not found" }, { status: 404 });
      }

      expireCache("catalog");
      return NextResponse.json(updated);
    } catch (error) {
      console.error("Update app error:", error);
      if ((error as { code?: string })?.code === "23505") {
        return NextResponse.json(
          { message: "An app with this slug already exists." },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { message: "Error updating app" },
        { status: 500 },
      );
    }
  },
);

export const PATCH = withAdminAuth(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      const body = await request.json();

      const allowedFields: Record<string, any> = {};
      if (typeof body.isFeatured === "boolean")
        allowedFields.isFeatured = body.isFeatured;
      if (typeof body.isActive === "boolean")
        allowedFields.isActive = body.isActive;
      if (typeof body.sortOrder === "number")
        allowedFields.sortOrder = body.sortOrder;
      if (typeof body.version === "string")
        allowedFields.version = body.version.trim();
      if (body.versionMode === "beta" || body.versionMode === "public")
        allowedFields.versionMode = body.versionMode;

      if (Object.keys(allowedFields).length === 0) {
        return NextResponse.json(
          { message: "No valid patch fields provided" },
          { status: 400 },
        );
      }

      const [updated] = await db
        .update(appsCatalog)
        .set({
          ...allowedFields,
          updatedAt: new Date(),
        })
        .where(eq(appsCatalog.id, id))
        .returning();

      if (!updated) {
        return NextResponse.json({ message: "App not found" }, { status: 404 });
      }

      expireCache("catalog");
      return NextResponse.json(updated);
    } catch (error) {
      console.error("Patch app error:", error);
      return NextResponse.json(
        { message: "Error updating app status" },
        { status: 500 },
      );
    }
  },
);

export const DELETE = withAdminAuth(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    try {
      const { id } = await params;
      await db.delete(appsCatalog).where(eq(appsCatalog.id, id));
      expireCache("catalog");
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Delete app error:", error);
      return NextResponse.json(
        { message: "Error deleting app" },
        { status: 500 },
      );
    }
  },
);
