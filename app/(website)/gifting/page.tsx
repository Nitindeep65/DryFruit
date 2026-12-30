import type { Metadata } from "next";
import Image from "next/image";
import { GiftingEnquiryForm } from "@/components/gifting-enquiry-form";
import { ProductCard } from "@/components/product-card";
import { Container, PageHeader, Section, TextLink } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts } from "@/lib/shop-rules";
import { cn } from "@/lib/utils";
import { BulkPrices } from "./bulk-prices";

const wrapCost = (fee: number) => (fee ? `costs ${rupees(fee)}` : "is free");

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Dry fruit gift boxes for weddings, festivals and work",
    description: `Ask for a price for dry fruit gift boxes: say how many, for which day and what should be inside. Gift wrap for a single order ${wrapCost((await rulesForKeptPage()).giftWrapFee)}.`,
    alternates: { canonical: `${SHOP.url}/gifting` },
  };
}

const waysToGive = (giftWrapFee: number) => [
  {
    title: "One gift",
    text: `Fill a cart, add gift wrap${giftWrapFee ? ` for ${rupees(giftWrapFee)}` : ""} at checkout and write a short message. Enter the address of the person who gets it.`,
    link: { href: "/shop", label: "Choose products" },
  },
  {
    title: "Wedding favours",
    text: "The same box for every guest. Tell us the number of guests, the day, and what you would like them to find inside.",
    link: { href: "/dry-fruit-calculator", label: "Work out the amount" },
  },
  {
    title: "For the office",
    text: "For a team or for clients. If you need a logo on the box or a company invoice, write it down and we tell you if we can do it.",
  },
];

export default async function GiftingPage() {
  const giftBoxes = (await productsForKeptPage({ category: "gift-boxes" })).map(convertDBProduct);
  const rules = await rulesForKeptPage();
  const hasBoxes = giftBoxes.length > 0;

  return (
    <>
      <PageHeader
        title="Gift boxes of dry fruits"
        text="Tell us how many boxes you need and what should be inside. You get a price before anything is packed."
        trail={[{ label: "Gifts" }]}
        pictures={["/products/cherries.jpg", "/products/cashews.jpg"]}
      >
        <a href="#enquiry" className={buttonVariants({ variant: "cta", size: "xl", className: "mt-5" })}>Ask for a price</a>
      </PageHeader>

      <Section className="py-8 sm:py-12 lg:py-16">
        <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-2">
          <figure>
            <Image
              src="/products/gift-box.jpg"
              alt="An open box with almonds, walnuts, cashews, dates, cherries and apricots"
              width={1200}
              height={1200}
              preload
              sizes="(max-width: 1023px) 100vw, 580px"
              className="aspect-[4/3] w-full rounded-xl object-cover object-[50%_60%] sm:aspect-[2/1] lg:aspect-[4/3]"
            />
            <figcaption className="mt-2 text-sm text-muted-foreground">An illustration. What goes into yours is agreed with you first.</figcaption>
          </figure>

          {hasBoxes && (
            <div>
              <h2 className="mb-5 font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Ready-made boxes</h2>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5">
                {giftBoxes.map((box) => <li key={box.id}><ProductCard product={box} sizes="(max-width: 1023px) 50vw, 280px" /></li>)}
              </ul>
            </div>
          )}

          <div className={cn(hasBoxes && "lg:col-span-2")}>
            <h2 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Three ways to give</h2>
            <ul className={cn("mt-5 grid gap-x-8", hasBoxes && "lg:grid-cols-3")}>
              {waysToGive(rules.giftWrapFee).map((way) => (
                <li key={way.title} className="border-t border-walnut/20 py-4">
                  <h3 className="text-base font-semibold text-walnut">{way.title}</h3>
                  <p className="mt-1 text-base leading-relaxed text-muted-foreground">{way.text}</p>
                  {way.link && <TextLink href={way.link.href}>{way.link.label}</TextLink>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-16 border-t border-border bg-sand">
        <Container className="grid gap-x-14 gap-y-10 py-10 sm:py-14 lg:grid-cols-[3fr_2fr] lg:py-16">
          <div className="min-w-0">
            <h2 id="enquiry-title" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Ask for a price</h2>
            <p className="mb-6 mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
              Fill in what you know. We write the email for you, and you send it.
            </p>
            <GiftingEnquiryForm />
          </div>
          <div className="space-y-8 lg:pt-2">
            <BulkPrices />
            <div>
              <h3 className="text-base font-semibold text-walnut">Delivery</h3>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                {deliveryTexts(rules).cost}. If the boxes go to more than one address, say so in the email.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
