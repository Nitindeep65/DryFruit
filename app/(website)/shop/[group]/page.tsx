import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/post-card";
import { ProductCard } from "@/components/product-card";
import { JsonLd } from "@/components/site/json-ld";
import { Container, PageHeader, Section, SectionHeading, TextLink } from "@/components/site/section";
import { findPost } from "@/lib/blog";
import type { Product } from "@/lib/data";
import { packSize, pricePer100g, rupees } from "@/lib/format";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { deliveryTexts } from "@/lib/shop-rules";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { listData } from "@/lib/structured-data";
import { guides, wordsFor } from "./guides";

type Props = { params: Promise<{ group: string }> };

/** Only the groups in guides.ts have a page. */
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ path }) => ({ group: path }));

const addressesOf = (products: Product[]) => products.map(({ slug }) => slug).join(" ");
const productsOf = async (category: string) => (await productsForKeptPage({ category, limit: 100 })).map(convertDBProduct);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await params;
  const guide = guides.find(({ path }) => path === group);
  if (!guide) return {};
  const url = `${SHOP.url}/shop/${guide.path}`;
  const products = await productsOf(guide.category);
  const { metaTitle: title, metaText: description, pictures } = wordsFor(guide, addressesOf(products));
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_IN", siteName: SHOP.name, title, description, url, images: [{ url: pictures[0] ?? "/og-image.jpg" }] },
    // An empty shelf is of no use to anyone who searches.
    ...(products.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function GroupPage({ params }: Props) {
  const { group } = await params;
  const guide = guides.find(({ path }) => path === group);
  if (!guide) notFound();

  const all = (await productsForKeptPage({ limit: 200 })).map(convertDBProduct);
  const { cost } = deliveryTexts(await rulesForKeptPage());
  const products = all.filter(({ category }) => category === guide.category);
  const sold = addressesOf(products);
  const { title, metaText, pictures } = wordsFor(guide, sold);
  const fits = (line: { for?: RegExp }) => !line.for || line.for.test(sold);
  const questions = guide.questions.filter(fits);
  const articles = guide.articles.flatMap((slug) => findPost(slug) ?? []).slice(0, 3);
  const others = SHOP_GROUPS.filter(({ category }) => category !== guide.category && all.some((product) => product.category === category));

  return (
    <>
      {products.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            description: metaText,
            url: `${SHOP.url}/shop/${guide.path}`,
            mainEntity: listData(products.map(({ slug }) => `/product/${slug}`)),
          }}
        />
      )}
      <PageHeader title={title} text={guide.text} trail={[{ href: "/shop", label: "Shop" }, { label: guide.name }]} pictures={pictures.length === 2 ? [pictures[0], pictures[1]] : undefined} />

      {products.length === 0 ? (
        <Section>
          <p className="text-base text-muted-foreground">Nothing in this group is on sale at the moment.</p>
          <TextLink href="/shop">See everything in the shop</TextLink>
        </Section>
      ) : (
        <>
          <Section className="py-8 sm:py-12 lg:py-14" aria-label="Products">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
              {products.map((product, index) => <li key={product.id}><ProductCard product={product} preload={index === 0} morph /></li>)}
            </ul>
          </Section>

          <section aria-labelledby="compare" className="bg-sand">
            <Container className="py-10 sm:py-14">
              <SectionHeading id="compare" title="Side by side" text={`Prices include all taxes. ${cost}.`} />
              <Comparison products={products} />
            </Container>
          </section>
        </>
      )}

      <Section aria-labelledby="choose">
        <SectionHeading id="choose" title="How to choose" />
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {guide.choose.filter(fits).map(({ title, text }) => (
            <div key={title} className="border-t border-border pt-4">
              <dt className="text-lg font-semibold text-walnut">{title}</dt>
              <dd className="mt-1.5 text-base leading-relaxed text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
        {questions.length > 0 && (
          <>
            <h2 className="mt-12 font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Questions people ask</h2>
            <dl className="mt-6 max-w-3xl divide-y divide-border border-y border-border">
              {questions.map(({ question, answer }) => (
                <div key={question} className="py-5">
                  <dt className="text-lg font-semibold text-walnut">{question}</dt>
                  <dd className="mt-1.5 text-base leading-relaxed text-muted-foreground">{answer}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </Section>

      {articles.length > 0 && (
        <Section className="border-t border-border" aria-labelledby="read">
          <SectionHeading id="read" title="Good to know before you buy" link={{ href: "/blog", label: "All articles" }} />
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{articles.map((post) => <li key={post.slug}><PostCard post={post} /></li>)}</ul>
        </Section>
      )}

      <Container className="pb-12 sm:pb-16">
        <nav aria-label="Other groups" className="flex flex-wrap gap-x-8 border-t border-border pt-4">
          {others.map((other) => <TextLink key={other.page} href={other.page}>{other.label}</TextLink>)}
          <TextLink href="/shop">Everything in the shop</TextLink>
        </nav>
      </Container>
    </>
  );
}

/** Cheapest first, by the price of 100 g in the pack that gives the most for the money. */
function Comparison({ products }: { products: Product[] }) {
  const rows = products
    .map((product) => {
      const packs = product.variants.filter(({ inStock }) => inStock).map((pack) => ({ pack, per100: pricePer100g(pack) }));
      const known = packs.flatMap(({ pack, per100 }) => (per100 ? [{ pack, per100 }] : []));
      return { product, lowest: known.sort((a, b) => a.per100 - b.per100)[0], soldOut: packs.length === 0 };
    })
    .sort((a, b) => (a.lowest?.per100 ?? Infinity) - (b.lowest?.per100 ?? Infinity));
  const cell = "px-3 py-3 align-top sm:px-4";
  return (
    <div tabIndex={0} role="region" aria-label="Products compared" className="-mx-4 overflow-x-auto bg-card sm:mx-0 sm:rounded-xl sm:border sm:border-border">
      <table className="w-full min-w-[38rem] border-collapse text-left text-base leading-snug text-[#4A3A26]">
        <thead>
          <tr className="border-b border-walnut/25 text-walnut">
            {["Product", "Where it comes from", "Packs", "Lowest price for 100 g"].map((name, column) => <th key={name} scope="col" className={`${cell} align-bottom font-semibold ${column === 0 ? "sticky left-0 bg-card" : ""}`}>{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ product, lowest, soldOut }) => (
            <tr key={product.id} className="border-b border-border last:border-0">
              <th scope="row" className={`${cell} sticky left-0 max-w-[42vw] bg-card font-semibold`}>
                <Link href={`/product/${product.slug}`} className="text-terracotta underline underline-offset-4 hover:text-terracotta-dark">{product.name}</Link>
              </th>
              <td className={cell}>{product.origin || "Ask us"}</td>
              <td className={cell}>{product.variants.map((pack) => `${packSize(pack)}: ${rupees(pack.price)}${pack.inStock ? "" : " (sold out)"}`).join(", ")}</td>
              <td className={`${cell} whitespace-nowrap`}>{lowest ? `${rupees(lowest.per100)} in the ${packSize(lowest.pack)} pack` : soldOut ? "Sold out" : "Sold by the piece"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
