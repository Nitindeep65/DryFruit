import type { Metadata } from "next";
import { isAdmin } from "@/lib/admin-auth";
import { getRules } from "@/lib/persistence/settings";
import { safeError } from "@/lib/safe-error";
import { DEFAULT_RULES, type ShopRules } from "@/lib/shop-rules";
import { ShopRulesProvider } from "@/lib/use-shop-rules";
import { AdminShell } from "./admin-shell";

export const metadata: Metadata = {
  title: "Admin", robots: { index: false, follow: false },
  // iPhones give messages about new orders only to a page that was added to the home screen, and for that it needs this.
  manifest: "/admin.webmanifest",
};

/** Only the parcel slip needs them here, so a fault must not close the whole admin area. */
async function rulesForSlip(): Promise<ShopRules> {
  try {
    return await getRules();
  } catch (error) {
    console.error("Error reading the settings for the admin area:", safeError(error));
    return DEFAULT_RULES;
  }
}

/** What is behind the sign-in is guarded by each API route. This only decides what to draw. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const signedIn = await isAdmin();
  return (
    <ShopRulesProvider rules={signedIn ? await rulesForSlip() : DEFAULT_RULES}>
      <AdminShell signedIn={signedIn}>{children}</AdminShell>
    </ShopRulesProvider>
  );
}
