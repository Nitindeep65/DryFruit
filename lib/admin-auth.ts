import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Server only. Every route that changes the shop or returns customer data must
// call requireAdmin(). Hiding a page in the browser does not protect its API.

const COOKIE = "vn_admin";
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const MIN_PASSWORD_LENGTH = 10;
// Was printed on the login page and is in the public git history.
const LEAKED_PASSWORDS = ["admin123"];

type Credentials = { email: string; password: string };

/** Admin credentials from the environment, or null when they are missing or unsafe. */
export function getAdminCredentials(): Credentials | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return null;
  if (password.length < MIN_PASSWORD_LENGTH || LEAKED_PASSWORDS.includes(password)) {
    console.error(
      `[Admin] ADMIN_PASSWORD is not safe to use. Choose a private one with at least ${MIN_PASSWORD_LENGTH} characters.`
    );
    return null;
  }
  return { email, password };
}

function sameText(a: string, b: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function credentialsMatch(expected: Credentials, email: string, password: string) {
  const emailOk = sameText(expected.email, email.trim().toLowerCase());
  const passwordOk = sameText(expected.password, password);
  return emailOk && passwordOk;
}

// The signing key comes from the credentials, so changing the password signs
// every existing session out.
let cachedKey: { source: string; key: Buffer } | null = null;
function signingKey({ email, password }: Credentials) {
  const source = `${email}\n${password}`;
  if (cachedKey?.source !== source) {
    cachedKey = { source, key: scryptSync(password, `valleynuts-admin:${email}`, 32) };
  }
  return cachedKey.key;
}

function sign(payload: string, credentials: Credentials) {
  return createHmac("sha256", signingKey(credentials)).update(payload).digest("base64url");
}

/** Stands for a text that must not be stored, such as a network address. Nobody can turn it back. */
export const fingerprint = (text: string, credentials: Credentials) => sign(`seen:${text}`, credentials);

export async function startAdminSession(credentials: Credentials) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${expires}.${randomBytes(16).toString("base64url")}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, credentials)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const credentials = getAdminCredentials();
  if (!credentials) return false;

  const [expires, nonce, signature, extra] = token.split(".");
  if (!expires || !nonce || !signature || extra !== undefined) return false;
  if (!sameText(signature, sign(`${expires}.${nonce}`, credentials))) return false;
  return Number(expires) > Date.now() / 1000;
}

/**
 * Returns a 401 response when the caller is not a signed-in admin, else null.
 *
 *   const denied = await requireAdmin();
 *   if (denied) return denied;
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return NextResponse.json({ success: false, error: "Please sign in as an admin" }, { status: 401 });
}
