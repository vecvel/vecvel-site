import { type NextRequest, NextResponse } from "next/server";
import { getCurrentAdminUser } from "./admin-auth";

export function withAdminAuth<Context = unknown>(
  handler: (
    request: NextRequest,
    context: Context,
    adminUser: NonNullable<Awaited<ReturnType<typeof getCurrentAdminUser>>>,
  ) => Promise<NextResponse>,
) {
  return async (request: NextRequest, context: Context) => {
    try {
      const admin = await getCurrentAdminUser();

      if (!admin) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }

      return await handler(request, context, admin);
    } catch (error) {
      console.error("Admin auth error:", error);
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
  };
}
