import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { countOrders } from "@/lib/persistence/orders";
import { safeError } from "@/lib/safe-error";

/** How many orders are in each stage, for the menu of the admin area. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    return NextResponse.json({ success: true, counts: await countOrders() });
  } catch (error) {
    console.error("Error counting orders:", safeError(error));
    return NextResponse.json({ success: false, error: "The orders could not be counted." }, { status: 500 });
  }
}
