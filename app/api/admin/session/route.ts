import { NextResponse } from "next/server";
import { endAdminSession, isAdmin } from "@/lib/admin-auth";

export async function GET() {
  const signedIn = await isAdmin();
  return NextResponse.json({ success: true, signedIn });
}

export async function DELETE() {
  await endAdminSession();
  return NextResponse.json({ success: true });
}
