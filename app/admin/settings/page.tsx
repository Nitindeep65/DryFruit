import { Check, X } from "lucide-react";
import { getAdminCredentials, isAdmin } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { SHOP } from "@/lib/shop-facts";
import { PageTitle, Panel } from "../parts";
import { AlertsPanel } from "./alerts-panel";
import { ArticlesPanel } from "./articles-panel";
import { ShopSettings } from "./shop-settings";

/** The rules of the shop, which the owner changes here, and what is connected and how to sign in, which is set at the host. */
export default async function SettingsPage() {
  // The layout only hides a page. What is written here must not reach anyone else.
  if (!(await isAdmin())) return null;

  const paymentKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";
  const canTakeMoney = Boolean(paymentKey && process.env.RAZORPAY_KEY_SECRET);
  const services = [
    { name: "Database", works: isDatabaseConfigured, yes: "Orders, products and settings are kept safely.", no: "Not connected. Orders and settings on a live site would be lost. Set DATABASE_URL." },
    {
      name: "Online payment (Razorpay)", works: canTakeMoney && !paymentKey.startsWith("rzp_test"),
      yes: "Real payments are taken.", no: canTakeMoney ? "Test mode: shoppers cannot pay with real money. Use the live keys from Razorpay." : "Not connected. Shoppers cannot pay online.",
    },
    {
      name: "Payments that confirm themselves (Razorpay webhook)", works: canTakeMoney && Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
      yes: "Razorpay tells the shop about each payment, also when the shopper has closed the page.",
      no: <>Not switched on. A payment is missed when a shopper closes the page too early, until you press “Check payments”. At Razorpay open Account &amp; Settings, then Webhooks, and add <span className="[overflow-wrap:anywhere]">{SHOP.url}/api/payments/webhook</span> with the events payment.authorized, payment.captured, order.paid and refund.processed. Write the same secret there and in RAZORPAY_WEBHOOK_SECRET at the host.</>,
    },
    { name: "Customers signing in (Google)", works: Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID), yes: "Shoppers can sign in and see their orders.", no: "Not connected. Shoppers cannot sign in, and so cannot order." },
  ];

  return (
    <div className="space-y-5">
      <PageTitle title="Settings" text="What you save here is in the shop at once: on every page, in the cart and at the checkout." />
      <AlertsPanel />
      <ShopSettings />
      <ArticlesPanel />

      <Panel title="What is connected" text="Checked each time you open this page. The keys are set at the host of the website, so that nobody can change them from here.">
        <ul className="divide-y divide-border">
          {services.map(({ name, works, yes, no }) => (
            <li key={name} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <span className={works ? "mt-0.5 text-sage" : "mt-0.5 text-destructive"}>{works ? <Check className="size-5" aria-label="Works" /> : <X className="size-5" aria-label="Does not work" />}</span>
              <p className="min-w-0 text-base text-walnut"><strong className="font-semibold">{name}</strong><span className="block text-muted-foreground">{works ? yes : no}</span></p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Signing in and out">
        <ul className="max-w-2xl list-disc space-y-2 pl-5 text-base text-walnut marker:text-earth">
          <li>Sign in at <strong className="font-semibold">/admin/login</strong> with {getAdminCredentials()?.email ?? "your admin email"} and your password. It works from any place and any device.</li>
          <li>Sign out with the button at the top. Without it you stay signed in for 7 days on this device.</li>
          <li>After 10 wrong passwords the sign-in waits for up to 15 minutes.</li>
          <li>To change the password, open your project at the host of the website, then Settings and Environment Variables. Write a new <code className="rounded bg-muted px-1.5 py-0.5 text-sm">ADMIN_PASSWORD</code> best with 20 characters or more made by a password manager, and publish the site again. Every device is signed out then.</li>
        </ul>
      </Panel>
    </div>
  );
}
