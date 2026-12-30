import { NextRequest, NextResponse } from "next/server";
import { credentialsMatch, getAdminCredentials, startAdminSession } from "@/lib/admin-auth";

// Slows down password guessing. Kept in memory, so each server instance counts
// separately and a restart clears it.
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: NextRequest) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email;
  const password = body?.password;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 });
  }

  const credentials = getAdminCredentials();
  if (!credentials) {
    return NextResponse.json(
      {
        success: false,
        error: "Admin sign-in is not set up. Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters on the server.",
      },
      { status: 503 }
    );
  }

  // No "await" between reading and saving the count: otherwise many attempts
  // sent at the same moment would all be counted as one.
  const key = clientKey(request);
  const now = Date.now();
  for (const [k, v] of failures) if (v.resetAt <= now) failures.delete(k);
  const previous = failures.get(key);
  if (previous && previous.count >= MAX_FAILURES) {
    return NextResponse.json(
      { success: false, error: "Too many attempts. Please try again in 15 minutes." },
      { status: 429 }
    );
  }
  if (!credentialsMatch(credentials, email, password)) {
    failures.set(key, { count: (previous?.count ?? 0) + 1, resetAt: previous?.resetAt ?? now + WINDOW_MS });
    return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 401 });
  }

  failures.delete(key);
  await startAdminSession(credentials);
  return NextResponse.json({ success: true });
}
