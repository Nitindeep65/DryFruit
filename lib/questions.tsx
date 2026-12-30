import Link from "next/link";
import type { Product } from "./data";
import { rupees, shortName } from "./format";
import { COD_FEE, SHIPPING_FEE } from "./pricing";
import { DELIVERY } from "./shop-facts";

export const answerLink = "font-semibold text-terracotta underline underline-offset-4";

/** `home` puts a question on the home page too. The answer "origins" depends on what is sold, see `originAnswer`. */
interface Question { q: string; a: "origins" | Exclude<React.ReactNode, string>; home?: true }

/** The answers say what lib/shop-facts.ts and the terms page say. Change those first. */
export const TOPICS: { id: string; title: string; questions: Question[] }[] = [
  {
    id: "shipping",
    title: "Delivery",
    questions: [
      { home: true, q: "What does delivery cost?", a: <>{DELIVERY.free}. Below that it costs {rupees(SHIPPING_FEE)}.</> },
      { home: true, q: "How long does it take?", a: <>{DELIVERY.time}, depending on where you live. We deliver across India. Remote PIN codes can take longer.</> },
      {
        q: "Where is my order?",
        a: <>Enter your order number on the <Link href="/track" className={answerLink}>tracking page</Link>. The number starts with VN-. You see it right after you order, and later under Orders in <Link href="/account" className={answerLink}>your account</Link>.</>,
      },
    ],
  },
  {
    id: "payment",
    title: "Paying",
    questions: [
      { q: "How can I pay?", a: <>Online by UPI, card or net banking, or in cash when the pack arrives.</> },
      { home: true, q: "What does cash on delivery cost?", a: <>{rupees(COD_FEE)} extra. Choose it at the payment step.</> },
      { q: "My money was taken, but the order failed", a: <>Write to us within 48 hours. We start a full refund within 5–7 business days.</> },
    ],
  },
  {
    id: "returns",
    title: "Returns and cancelling",
    questions: [
      {
        home: true, q: "What can I return?",
        a: <>Within 7 days of delivery you can ask for a replacement or a full refund if the product is damaged or tampered with, is clearly different from what you ordered, or has expired. Food that has been opened and eaten cannot be returned, unless something is wrong with its quality.</>,
      },
      { q: "How do I ask for it?", a: <>Write to us with your order number and a photo. Once we approve it, a refund takes 5–7 business days. <Link href="/terms#returns" className={answerLink}>Read the full rules</Link></> },
      { q: "Can I cancel my order?", a: <>Yes, free of charge within 2 hours of ordering, if it has not been packed or sent yet. Write to us.</> },
    ],
  },
  {
    id: "products",
    title: "Products and larger orders",
    questions: [
      {
        home: true, q: "Does everything come from Kashmir?", a: "origins",
      },
      { home: true, q: "How do I store dry fruits?", a: <>In an airtight jar, somewhere cool, dry and out of the sun. Nuts can also go in the fridge. The best-before date is on the pack. <Link href="/nutrition" className={answerLink}>More about storing</Link></> },
      { q: "Can I order many boxes?", a: <>Yes. Tell us how many, for which day and what should be inside on the <Link href="/gifting#enquiry" className={answerLink}>gifts page</Link>, and ask for a price.</> },
    ],
  },
];

/** Says of what is sold today where it comes from, in the words of each product's page. */
export function originAnswer(products: Pick<Product, "name" | "origin">[]) {
  const named = products.filter(({ origin }) => origin);
  return (
    <>
      {named.some(({ origin }) => !/kashmir/i.test(origin)) && "No. "}
      {named.map(({ name, origin }) => `${shortName(name)}: ${origin}. `)}
      {products.length > 0 && named.length === products.length ? "Each product's page names its place. " : "Where a product's page names no place, ask us. "}
      <Link href="/why-us" className={answerLink}>See the places</Link>
    </>
  );
}
