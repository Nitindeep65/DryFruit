import { NextRequest, NextResponse } from "next/server";
import { credentialsMatch, fingerprint, getAdminCredentials, startAdminSession } from "@/lib/admin-auth";
import { countTry } from "@/lib/sign-in-limit";
import { visitorAddress } from "@/lib/visitor-address";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email;
  const password = body?.password;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return NextResponse.json({ success: false, error: "Write your email and your password." }, { status: 400 });
  }

  const credentials = getAdminCredentials();
  if (!credentials) {
    return NextResponse.json(
      { success: false, error: "Signing in is not set up yet. Reload this page to see what is missing." },
      { status: 503 }
    );
  }

  const { allowed, forget } = await countTry(fingerprint(visitorAddress(request.headers), credentials));
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Too many tries. Please wait 15 minutes, then try again." },
      { status: 429 }
    );
  }
  if (!credentialsMatch(credentials, email, password)) {
    return NextResponse.json({ success: false, error: "The email or the password is not right." }, { status: 401 });
  }

  await forget();
  await startAdminSession(credentials);
  return NextResponse.json({ success: true });
}
