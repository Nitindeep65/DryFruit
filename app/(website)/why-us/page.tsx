import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, MapPin, PackageCheck, Truck } from "lucide-react";
import { Origins } from "@/components/site/origins";
import { Container, PageHeader, Section, SectionHeading, TextLink } from "@/components/site/section";
import { ProductImage } from "@/components/site/product-image";
import { buttonVariants } from "@/components/ui/button";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { deliveryTexts, type ShopRules } from "@/lib/shop-rules";

export const metadata: Metadata = {
  title: "Our story: what we sell and where it comes from",
  description: "ValleyNuts sells nuts and dried fruits online from Jammu & Kashmir. See where our foods grow and how a pack gets to you.",
  alternates: { canonical: `${SHOP.url}/why-us` },
};

function stepsWith(rules: ShopRules) {
  const { cod, cost, time } = deliveryTexts(rules);
  return [
    { icon: MapPin, title: "You choose", text: "Every product shows its pack sizes, the full price and the price of 100 g." },
    { icon: Banknote, title: "You pay", text: `Online by UPI, card or net banking.${cod ? ` ${cod}.` : ""}` },
    { icon: PackageCheck, title: "It is packed", text: `${SHOP.foodSafety}.` },
    { icon: Truck, title: "It comes to you", text: `In ${time}. ${cost}.` },
  ];
}

export default async function OurStoryPage() {
  const products = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct).filter((product) => product.origin);
  const rules = await rulesForKeptPage();
  const known: string[] = SHOP_GROUPS.map((group) => group.category);
  const groups = [
    ...SHOP_GROUPS.map((group) => ({ label: group.label as string, products: products.filter((product) => product.category === group.category) })),
    { label: "Also in the shop", products: products.filter((product) => !known.includes(product.category)) },
  ].filter((group) => group.products.length > 0);

  return (
    <>
      <PageHeader
        title="We sell dry fruits and tell you where they grow"
        text={`${SHOP.name} is an online shop for nuts and dried fruits in ${SHOP.region}.`}
        trail={[{ label: "Our story" }]}
        pictures={["/products/walnuts.jpg", "/products/almonds.jpg"]}
      />

      {/*
        THE OWNER'S STORY GOES HERE.
        Who started ValleyNuts, when and why, in the owner's own words, with a real photo if there is one.
        Until the owner has written it, this page says only what lib/shop-facts.ts and the products say.
        See .claude/rules/claims.md before adding names, years or numbers.
      */}

      <Origins products={products} />

      <Section aria-labelledby="places">
        <SectionHeading
          id="places"
          title="Everything we sell today"
          text="Each product with the place it comes from."
        />
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.label}>
              <h3 className="font-heading text-2xl text-walnut">{group.label}</h3>
              <ul className="mt-3 divide-y divide-walnut/15 border-y border-walnut/15">
                {group.products.map((product) => (
                  <li key={product.id}>
                    <Link href={`/product/${product.slug}`} className="group flex items-center gap-4 py-3">
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                        <ProductImage src={product.images[0]} alt="" category={product.category} sizes="64px" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-base font-semibold text-walnut underline-offset-4 group-hover:underline">{product.name}</span>
                        <span className="block text-base text-muted-foreground">{product.origin}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-sand" aria-labelledby="way">
        <Container className="py-10 sm:py-14 lg:py-16">
          <SectionHeading id="way" title="How a pack gets to you" link={{ href: "/track", label: "Track an order" }} />
          <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {stepsWith(rules).map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 border-t border-walnut/20 pt-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-terracotta" strokeWidth={1.75} />
                <div>
                  <h3 className="text-base font-semibold text-walnut">{title}</h3>
                  <p className="mt-1 text-base leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Section aria-labelledby="ask">
        <div className="max-w-2xl">
          <h2 id="ask" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Questions before you buy?</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Write to <a href={`mailto:${rules.email}`} className="font-semibold text-terracotta underline underline-offset-4">{rules.email}</a>.
            Also when a pack arrives damaged or is not what you ordered: you have 7 days after delivery to tell us.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/shop" className={buttonVariants({ variant: "cta", size: "xl" })}>Shop dry fruits</Link>
            <TextLink href="/support">Help and contact</TextLink>
          </div>
        </div>
      </Section>
    </>
  );
}
