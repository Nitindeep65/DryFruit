import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAnalytics } from "@/lib/persistence/analytics";
import { safeError } from "@/lib/safe-error";

const PERIODS = [7, 30, 90];

/** `days` is 7, 30 or 90. */
export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const asked = Number(request.nextUrl.searchParams.get("days"));
    const data = await getAnalytics(PERIODS.includes(asked) ? asked : 30);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error fetching analytics:", safeError(error));
    return NextResponse.json({ success: false, error: "The figures could not be read" }, { status: 500 });
  }
}
