// Shared by the server and browser checks.

/** The admin of the test shop. Exists only in the test copy. */
export const ADMIN = { email: "owner@example.com", password: "test-only-password" };
export const RAZORPAY_SECRET = "test-only-secret";
/** Addresses that may open the admin area. Each has its own limit on wrong passwords. */
export const ADMIN_IPS = ["127.0.0.1", "10.0.0.8", "10.0.0.9"];

export const ALICE = { email: "alice@example.com", email_verified: true };

/** Counts checks and remembers the ones that failed. */
export function createReport(name) {
  let passed = 0;
  const failed = [];
  return {
    check(what, isTrue, details = "") {
      if (isTrue) passed++;
      else failed.push(`${what}  ${typeof details === "string" ? details : JSON.stringify(details)}`.slice(0, 300));
    },
    /** Prints the result. Returns true when everything passed. */
    print() {
      console.log(`${failed.length ? "FAIL" : "ok  "} ${name}: ${passed} passed, ${failed.length} failed`);
      for (const line of failed) console.log(`       ${line}`);
      return failed.length === 0;
    },
  };
}
