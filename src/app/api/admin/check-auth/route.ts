import { NextResponse } from "next/server";
import { getCurrentAdminUser } from "@/lib/admin-auth";

export async function GET() {
  try {
    const user = await getCurrentAdminUser();

    if (user) {
      return NextResponse.json({ authenticated: true, user }, { status: 200 });
    }

    return NextResponse.json({ authenticated: false }, { status: 401 });
  } catch (error) {
    console.error("Check-auth error:", error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
