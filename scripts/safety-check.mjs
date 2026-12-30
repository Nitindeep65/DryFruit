#!/usr/bin/env node
/**
 * Safety check: finds mistakes that would expose the shop or its customers.
 * Reads files only, takes about a second, and never prints a secret's value.
 *
 *   npm run check:safety
 *
 * It checks that
 *   1. every API handler requires an admin or a signed-in customer, or is listed in PUBLIC below
 *   2. git would not publish customer data, .env files or private keys
 *   3. no password or key is written in the code, or used as a fallback
 *   4. nothing secret can reach the browser
 *
 * It cannot judge logic. Exit code is 1 when it finds a problem.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

/** Handlers anyone may call, and why that is safe. Add a line only after checking what it returns. */
const PUBLIC = {
  "POST /api/admin/login": "checks the password itself and limits attempts",
  "GET /api/admin/session": "only says whether this browser is signed in",
  "DELETE /api/admin/session": "signs this browser out",
  "POST /api/count": "adds to the totals of the day; takes known names only and keeps nothing about the visitor",
  "GET /api/pictures/[id]": "pictures that the admin uploaded for the shop",
  "GET /api/cms": "storefront content; drafts need an admin, checked inside",
  "POST /api/coupons/check": "answers only whether the code that was sent counts; 20 tries a minute, and never lists the codes",
  "POST /api/events/track": "adds an anonymous event, returns nothing about anyone",
  "POST /api/orders/create": "guests can order; the server works out the price",
  "GET /api/orders/track": "needs the order number; shows city and state only",
  "GET /feeds/google.xml": "the public catalogue, for Google Shopping",
  "GET /feeds/blog.xml": "published articles only",
  "GET /api/products": "the public catalogue",
  "GET /api/products/[slug]": "the public catalogue",
  "POST /api/razorpay/create-order": "needs the order id and number; amount comes from the stored order",
  "POST /api/razorpay/verify-payment": "needs a valid Razorpay signature",
  "POST /api/payments/webhook": "needs a signature made with the webhook secret; the payment itself is asked at Razorpay",
  "POST /api/razorpay/check-payment": "needs the order id and number; answers only whether that order is paid",
};

const problems = [];
const report = (file, line, message) => problems.push(`${file}${line ? `:${line}` : ""}  ${message}`);
const lineAt = (text, index) => text.slice(0, index).split("\n").length;

// Everything git tracks or would add. Ignored files are left out, as git leaves them out.
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8", maxBuffer: 1 << 26 })
  .split("\0")
  .filter((f) => f && existsSync(f) && statSync(f).isFile());
const sources = files
  .filter((f) => /\.(m?[jt]sx?|cjs|json|sql|md|ya?ml|toml|sh|html|env[\w.]*)$/.test(f) && f !== "package-lock.json")
  .map((file) => ({ file, text: readFileSync(file, "utf8") }));
const code = sources.filter(({ file }) => /\.(m?[jt]sx?|cjs)$/.test(file) && !file.startsWith("scripts/"));

// ── 1. Who may call each API handler ────────────────────────────────────────
const METHODS = "GET|HEAD|OPTIONS|POST|PUT|PATCH|DELETE";
const seen = new Set();
let handlers = 0;
for (const { file, text } of code) {
  if (/^\s*["']use server["']/m.test(text)) {
    report(file, 0, "server actions can be called by anyone, and this check cannot see their guard. Use a route handler");
  }
  if (!/^app\/.*route\.[jt]sx?$/.test(file)) continue;

  const route = "/" + file.replace(/^app\//, "").replace(/\/route\.[jt]sx?$/, "").replace(/\([^/]+\)\//g, "");
  const starts = [...text.matchAll(new RegExp(`^export async function (${METHODS})\\b`, "gm"))];
  for (const m of text.matchAll(new RegExp(`^export (?!async function )[^\\n]*\\b(${METHODS})\\b`, "gm"))) {
    report(file, lineAt(text, m.index), `write ${m[1]} as "export async function ${m[1]}" so its guard can be checked`);
  }
  for (const m of starts) {
    handlers += 1;
    const next = text.slice(m.index + 1).search(/^export /m);
    const body = text.slice(m.index, next < 0 ? undefined : m.index + 1 + next).replace(/^\s*\/\/.*$/gm, "");
    const name = `${m[1]} ${route}`;
    seen.add(name);

    // The admin check has to come before any other work, and its answer has to be used.
    const firstAwait = body.search(/\bawait\b/);
    const admin = body.match(/const (\w+) = await requireAdmin\(\);\s*if \(\1\) return \1;/);
    const adminFirst = admin && body.indexOf("await", admin.index) === firstAwait;
    const customer = /const (\w+) = await getCustomer\(\w+\);\s*if \(!\1\)\s*\{?\s*return\b/.test(body);
    if (adminFirst || customer || name in PUBLIC) continue;
    report(file, lineAt(text, m.index), `${name} can be called by anyone. Start it with requireAdmin(), use getCustomer(), or list it in PUBLIC`);
  }
}
for (const name of Object.keys(PUBLIC)) {
  if (!seen.has(name)) report("scripts/safety-check.mjs", 0, `PUBLIC lists "${name}", which no longer exists`);
}

// ── 2. Files that must never be published ───────────────────────────────────
for (const file of files) {
  if (/(^|\/)\.env(?!\.example$)/.test(file)) report(file, 0, "git would publish this .env file");
  if (/^data\//.test(file) && file !== "data/settings.json") report(file, 0, "git would publish shop or customer data");
  if (/\.(pem|key|p12|pfx)$/.test(file)) report(file, 0, "git would publish this key file");
}

// ── 3. Passwords and keys written in the code ───────────────────────────────
const PLACEHOLDER = /your|example|placeholder|change|xxx|\.\.\.|<|\*\*\*|test|dummy|user:pass|username:password/i;
const SECRETS = [
  ["a live Razorpay key", /\brzp_live_\w{8,}/g],
  ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ["an access token", /\b(?:gh[pousr]_\w{30,}|github_pat_\w{30,}|sk-[\w-]{24,}|sk_live_\w{16,}|xox[abp]-[\w-]{20,}|AKIA[A-Z0-9]{16}|vercel_blob_rw_\w{20,})/g],
  ["a database address with its password", /\bpostgres(?:ql)?:\/\/[^\s:"'`]+:[^\s@"'`]+@[^\s"'`]+/g],
  ["a password or key", /\b\w*(?:PASSWORD|SECRET|PRIVATE_KEY|API_KEY)\b["']?\s*[:=]\s*["'`][^"'`\s$]{8,}["'`]/g],
];
for (const { file, text } of sources) {
  for (const [kind, pattern] of SECRETS) {
    for (const m of text.matchAll(pattern)) {
      if (!PLACEHOLDER.test(m[0])) report(file, lineAt(text, m.index), `looks like ${kind}. Move it to .env.local and replace it at the provider`);
    }
  }
}
for (const { file, text } of code) {
  for (const m of text.matchAll(/process\.env\.(\w*(?:PASSWORD|SECRET|ADMIN_EMAIL|DATABASE_URL)\w*)\s*(?:\|\||\?\?)\s*["'`][^"'`]/g)) {
    report(file, lineAt(text, m.index), `${m[1]} has a built-in fallback. Refuse to run when it is missing`);
  }
}

// ── 4. Secrets that could reach the browser ─────────────────────────────────
for (const { file, text } of code) {
  for (const m of text.matchAll(/NEXT_PUBLIC_\w*(?:SECRET|PASSWORD|DATABASE|PRIVATE)\w*/g)) {
    report(file, lineAt(text, m.index), `${m[0]} is sent to every visitor because of its NEXT_PUBLIC_ prefix`);
  }
  if (!/^\s*["']use client["']/m.test(text.slice(0, 500))) continue;
  for (const m of text.matchAll(/process\.env\.(?!NEXT_PUBLIC_|NODE_ENV\b)(\w+)/g)) {
    report(file, lineAt(text, m.index), `browser code uses the server setting ${m[1]}`);
  }
  for (const m of text.matchAll(/^import (?!type\b)[^;]*?from ["'](@\/lib\/(?:db|admin-auth|customer-auth|persistence\/[\w-]+))["']/gm)) {
    report(file, lineAt(text, m.index), `browser code imports ${m[1]}, which is for the server`);
  }
}

// The browser tests use a stand-in for lib/auth-context.tsx, so the real file is looked at here.
const signIn = readFileSync("lib/auth-context.tsx", "utf8");
if (!/onAuthStateChanged\(auth, \(u\) => \{\s*forgetOtherAddresses\(u\?\.uid\)/.test(signIn) || !/forgetOtherAddresses\(\);[^\n]*\n\s*await signOut\(auth\)/.test(signIn)) {
  report("lib/auth-context.tsx", 0, "a remembered address must be removed when a session ends and before signing out");
}

if (problems.length) {
  console.error(`Safety check: ${problems.length} problem${problems.length === 1 ? "" : "s"}\n`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Safety check passed: ${handlers} API handlers, ${files.length} files.`);
