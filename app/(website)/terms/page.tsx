import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageHeader, Section } from "@/components/site/section";
import { rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts, type ShopRules } from "@/lib/shop-rules";

export const metadata: Metadata = {
  title: "Terms: orders, delivery, returns and privacy",
  description: "The terms for buying from ValleyNuts: orders and prices, payment, delivery, returns and refunds, cancelling, accounts and how we use your data.",
  alternates: { canonical: `${SHOP.url}/terms` },
};

/** Change this date whenever the text below changes. */
const UPDATED = "30 December 2026";

const link = "font-semibold text-terracotta underline underline-offset-4";

/** The footer, the cookie notice and the help page link to these ids. */
function sectionsWith(rules: ShopRules): { id: string; title: string; content: React.ReactNode }[] {
  const { cod, cost, time } = deliveryTexts(rules);
  const email = <a href={`mailto:${rules.email}`} className={link}>{rules.email}</a>;
  return [
    {
      id: "acceptance",
      title: "1. Acceptance of terms",
      content: (
        <>
          <p>By using valleynuts.shop (“the Website”) or placing an order on it, you agree to these Terms &amp; Conditions, including <a href="#privacy" className={link}>section 12 on privacy</a>. If you do not agree, please do not use the Website.</p>
          <p>{SHOP.name} may update these terms at any time. If you keep using the Website after a change, you accept the changed terms.</p>
        </>
      ),
    },
    {
      id: "eligibility",
      title: "2. Who can order",
      content: <p>You must be at least 18 years old and a resident of India to place an order. By using the Website, you confirm that you are. {SHOP.name} may refuse service to anyone, for any reason, at any time.</p>,
    },
    {
      id: "products",
      title: "3. Products",
      content: (
        <>
          <p>We sell nuts, dried fruits and similar foods. The page of a product says where it comes from, if we know the place. {SHOP.foodSafety}.</p>
          <p>Pictures of products are illustrations. Colour, size and shape vary naturally from batch to batch.</p>
        </>
      ),
    },
    {
      id: "orders",
      title: "4. Orders and prices",
      content: (
        <>
          <p>All prices are in Indian rupees (₹) and include the taxes that apply, unless stated otherwise. Prices can change without notice. The price at the time your order is confirmed is the one you pay.</p>
          <p>Your order is accepted when we confirm it. We may cancel an order if there was a mistake in the price. We may also refuse or cancel orders at our discretion, for example when we suspect fraud or a product is out of stock.</p>
        </>
      ),
    },
    {
      id: "payment",
      title: "5. Payment",
      content: (
        <>
          <p>We accept UPI, credit and debit cards (Visa, Mastercard, RuPay) and net banking. {cod && `${cod}.`}</p>
          <p>Online payments are processed by the payment company Razorpay. {SHOP.name} does not store your card or bank details.</p>
          <p>If a payment failed but the money left your account, contact us within 48 hours. We will start a full refund within 5–7 business days.</p>
        </>
      ),
    },
    {
      id: "shipping",
      title: "6. Shipping and delivery",
      content: (
        <>
          <p>We ship across India. {cost}.</p>
          <p>{rules.daysUntil > 2 && "Orders are usually sent within 1–2 business days. "}Delivery usually takes {time}, depending on where you live, and can take longer for remote PIN codes. These times are estimates and not guaranteed. {SHOP.name} is not liable for delays caused by courier companies, natural disasters or anything else beyond our control.</p>
          <p>You can follow your order with its number on the <Link href="/track" className={link}>tracking page</Link>.</p>
        </>
      ),
    },
    {
      id: "returns",
      title: "7. Returns, replacements and refunds",
      content: (
        <>
          <p>You have 7 days from the date of delivery to ask for a replacement or a full refund, if:</p>
          <ul className="list-disc space-y-1 pl-5 marker:text-terracotta">
            <li>the product is damaged or has been tampered with,</li>
            <li>the product is significantly different from what you ordered, or</li>
            <li>the product has expired.</li>
          </ul>
          <p>To start a return, write to {email} with your order number and a photo of the product.</p>
          <p>Food that has been opened and consumed cannot be returned, unless there is a verifiable problem with its quality. Refunds go to the original payment method within 5–7 business days of approval.</p>
        </>
      ),
    },
    {
      id: "cancellation",
      title: "8. Cancelling an order",
      content: (
        <>
          <p>You can cancel your order free of charge within 2 hours of placing it by contacting us. Once the order has been packed or sent, it cannot be cancelled. For prepaid orders cancelled after they were sent, we give a refund once the product has come back and been checked.</p>
          <p>{SHOP.name} may cancel orders because a product is out of stock, a price was wrong or we suspect fraud. You then promptly get a full refund.</p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "9. Your account",
      content: <p>You can sign in with your mobile number or a Google account. You are responsible for keeping your sign-in details to yourself, and for everything done with your account. {SHOP.name} is not responsible for losses from unauthorised use of your account. If you suspect that someone else has used it, tell us immediately at {email}.</p>,
    },
    {
      id: "ip",
      title: "10. Intellectual property",
      content: <p>Everything on this Website, including text, pictures, logos, product descriptions and graphics, belongs to {SHOP.name} or its licensors and is protected by copyright and trademark law. You may not copy, distribute or use any of it without written permission from {SHOP.name}.</p>,
    },
    {
      id: "liability",
      title: "11. Limits of liability",
      content: <p>As far as the law allows, {SHOP.name}, its directors, employees and affiliates are not liable for any indirect, incidental, special or consequential damages from your use of our products or the Website. Our highest liability in any dispute is the value of the order in question. Nothing in these terms limits liability for death, personal injury or fraud.</p>,
    },
    {
      id: "privacy",
      title: "12. Privacy and your data",
      content: (
        <>
          <p>We collect and use your personal data (name, phone, email, address and your orders) to fulfil orders and to improve your experience. We do not sell your data to third parties.</p>
          <p>Some companies receive the details they need for their part: Razorpay for online payments, Google for signing in, the courier for the delivery, and the companies that run our website and its database.</p>
          <p>If you tick “Remember this address on this device” at checkout, your name, address, email and phone number are also kept in your browser, so that the next order needs no typing. Signing out deletes them there, and so does “Remove this address” in the settings of your account.</p>
          <p>We count how often our pages are opened, what is pressed, from which kind of site visits come, such as Google, and whether it was on a phone or a computer. We keep only totals for each day, without a cookie and without anything that says who you are. When you order, we also note with the order how that visit began, for example with a Google search. We also record what is added to carts. Which products you look at is recorded only after you choose “Accept All” in the cookie notice.</p>
          <p>By using the Website, you consent to this collection of data. For questions about your data, write to {email}.</p>
        </>
      ),
    },
    {
      id: "governing",
      title: "13. Governing law and disputes",
      content: <p>These Terms &amp; Conditions are governed by the laws of India. The courts of Srinagar, Jammu &amp; Kashmir, have exclusive jurisdiction over any dispute about them. Please write to us first at {email}, so that we can try to settle it together before anyone goes to court.</p>,
    },
    {
      id: "contact",
      title: "14. Contact",
      content: <p>Questions about these terms? Write to {email}. {SHOP.name}, {SHOP.region}.</p>,
    },
  ];
}

export default async function TermsPage() {
  const sections = sectionsWith(await rulesForKeptPage());
  const contents = (
    <ol>
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className="flex min-h-11 items-center py-1.5 text-base leading-snug text-walnut underline-offset-4 hover:underline lg:min-h-9 lg:text-sm lg:text-muted-foreground lg:hover:text-walnut">
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <PageHeader title="Terms & Conditions" text="They apply to this website and to everything you buy on it." trail={[{ label: "Terms" }]}>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: {UPDATED}</p>
      </PageHeader>

      <Section className="py-6 sm:py-10 lg:py-16">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[16rem_1fr]">
          <details className="group rounded-xl border border-border bg-card lg:hidden">
            <summary className="flex min-h-12 cursor-pointer rounded-xl px-4 list-none items-center justify-between gap-3 text-base font-semibold text-walnut [&::-webkit-details-marker]:hidden">
              Contents <ChevronDown className="size-5 text-terracotta group-open:rotate-180" strokeWidth={1.75} />
            </summary>
            <nav aria-label="Contents" className="border-t border-border px-4 py-2">{contents}</nav>
          </details>
          <nav aria-label="Contents" className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto">
            <p className="mb-2 text-base font-semibold text-walnut">Contents</p>
            {contents}
          </nav>

          <div className="max-w-[68ch] space-y-9">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="font-heading text-2xl leading-snug text-walnut">{section.title}</h2>
                <div className="mt-2 space-y-3 text-base leading-relaxed text-foreground">{section.content}</div>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
