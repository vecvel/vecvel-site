import { type NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/admin-middleware";
import { saveUploadedFile, UploadError } from "@/lib/upload";

async function handler(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "No file provided" },
        { status: 400 },
      );
    }

    const url = await saveUploadedFile(file);
    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { message: "Internal server error during file upload" },
      { status: 500 },
    );
  }
}

export const POST = withAdminAuth(handler);
