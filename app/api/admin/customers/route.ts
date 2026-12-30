import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { listCustomers } from "@/lib/persistence/customers";
import { safeError } from "@/lib/safe-error";

/** People come from their orders and accounts, so there is nothing to add or change here. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { customers, source } = await listCustomers();
    return NextResponse.json({ success: true, customers, count: customers.length, source });
  } catch (error) {
    console.error("Error reading the customers:", safeError(error));
    return NextResponse.json({ success: false, error: "The customers could not be read. Please try again." }, { status: 500 });
  }
}
