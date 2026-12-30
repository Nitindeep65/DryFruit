import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { Banknote, MapPin, RotateCcw, Truck } from "lucide-react";
import type { Product } from "@/lib/data";
import { packSize, rupees } from "@/lib/format";
import { getProductBySlug as dbGetProductBySlug, listProducts } from "@/lib/persistence/products";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { DELIVERY, SHOP } from "@/lib/shop-facts";
import { FrequentlyBoughtTogether } from "@/components/frequently-bought-together";
import { Morph } from "@/components/site/morph";
import { Origins } from "@/components/site/origins";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, Container, Section, SectionHeading } from "@/components/site/section";
import { GROUPS } from "../../shop/filters";
import { DetailSections } from "./detail-sections";
import { Gallery } from "./gallery";
import { BuyBox } from "./product-client";
import { ShareButton } from "./share-button";
import { Uses } from "./uses";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Null only when there is no such product to buy. A database error must not become a page that is kept as "not found". */
const getProduct = cache(async (slug: string) => {
  const result = await dbGetProductBySlug(slug);
  // Without a pack size there is nothing to show a price for or to buy.
  return result?.product.variants.length ? convertDBProduct(result.product) : null;
});

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 100 });
    return products.map((p) => ({ slug: p.slug }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

const absolute = (address: string) => new URL(address, SHOP.url).href;
const groupLabel = (product: Product) => GROUPS.find(({ id }) => id === product.category)?.label ?? "Products";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };

  const [pack] = product.variants;
  const description = [
    product.shortDescription.replace(/\.$/, ""),
    `${packSize(pack)} for ${rupees(pack.price)}`,
    `${DELIVERY.free}.`,
  ].filter(Boolean).join(". ");
  const url = `${SHOP.url}/product/${product.slug}`;
  const images = [product.images[0] ? { url: product.images[0], alt: product.name } : { url: "/og-image.jpg" }];

  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_IN", siteName: SHOP.name, title: product.name, description, url, images },
    twitter: { card: "summary_large_image", title: product.name, description, images },
  };
}

/** What search engines read. Only facts that are also on the page. */
function structuredData(product: Product) {
  const url = `${SHOP.url}/product/${product.slug}`;
  const trail = [
    { name: "Home", item: SHOP.url },
    { name: "Shop", item: `${SHOP.url}/shop` },
    { name: groupLabel(product), item: `${SHOP.url}/shop?category=${product.category}` },
    { name: product.name, item: url },
  ];
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description || product.shortDescription,
      url,
      image: product.images.length > 0 ? product.images.map(absolute) : undefined,
      brand: { "@type": "Brand", name: SHOP.name },
      sku: product.variants[0].sku,
      offers: product.variants.map((pack) => ({
        "@type": "Offer",
        name: `${product.name}, ${packSize(pack)}`,
        sku: pack.sku,
        price: pack.price,
        priceCurrency: "INR",
        availability: `https://schema.org/${pack.inStock ? "InStock" : "OutOfStock"}`,
        url,
        seller: { "@type": "Organization", name: SHOP.name },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: trail.map((step, index) => ({ "@type": "ListItem", position: index + 1, ...step })),
    },
  ];
}

/** Those the shop pairs with this product first, then the rest of its group. */
function relatedTo(product: Product, all: Product[]) {
  const others = all.filter(({ slug }) => slug !== product.slug);
  const pairs = others.filter(({ slug }) => product.pairsWith?.includes(slug));
  const sameGroup = others.filter((other) => other.category === product.category);
  return [...new Set([...pairs, ...sameGroup, ...others])].slice(0, 4);
}

const delivery = [
  { icon: Truck, title: DELIVERY.free, text: `${DELIVERY.fee}. Arrives in ${DELIVERY.time}.` },
  { icon: Banknote, title: DELIVERY.cod },
  { icon: RotateCcw, title: DELIVERY.returns, text: "Damaged, wrong or not as described? Write to us." },
];

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const all = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct);
  const related = relatedTo(product, all);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(product)).replace(/</g, "\\u003c") }}
      />

      <Container className="pb-12 pt-3 sm:pt-5 lg:pb-16">
        <Breadcrumbs
          trail={[
            { href: "/shop", label: "Shop" },
            { href: `/shop?category=${product.category}`, label: groupLabel(product) },
            { label: product.name },
          ]}
        />

        <div className="mt-3 grid gap-x-8 gap-y-6 md:grid-cols-2 md:grid-rows-[auto_1fr] lg:mt-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-x-12 xl:gap-x-16">
          <Morph slug={product.slug}><Gallery images={product.images} name={product.name} category={product.category} /></Morph>

          {/* Follows the page: held at the top when the screen is tall enough, else by its lower end so the button can be reached. */}
          <div className="min-w-0 self-start md:sticky md:top-24 md:col-start-2 md:row-span-2 md:row-start-1 [@media(max-height:53rem)]:md:bottom-4 [@media(max-height:53rem)]:md:top-auto [@media(max-height:53rem)]:md:self-end">
            <div className="flex items-start gap-3">
              <h1 className="min-w-0 flex-1 font-heading text-[1.75rem] leading-[1.15] text-walnut [overflow-wrap:anywhere] lg:text-[2.25rem]">{product.name}</h1>
              <ShareButton name={product.name} />
            </div>
            {product.origin && (
              <p className="mt-1.5 flex items-start gap-1.5 text-base text-muted-foreground">
                <MapPin className="mt-1 size-4 shrink-0 text-terracotta" strokeWidth={1.75} aria-hidden="true" />
                <span><span className="sr-only">Origin: </span>{product.origin}</span>
              </p>
            )}

            <BuyBox product={product} />

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {delivery.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3 py-3">
                  <Icon className="mt-0.5 size-5 shrink-0 text-terracotta" strokeWidth={1.75} aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <span className="block text-[0.9375rem] font-semibold text-walnut">{title}</span>
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <DetailSections product={product} />
        </div>
      </Container>

      <Uses product={product} />
      <Origins products={all} current={product.slug} />

      {related.length > 0 && (
        <Section aria-labelledby="related">
          <SectionHeading id="related" title="You may also like" link={{ href: "/shop", label: "See all products" }} />
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4 lg:gap-x-6">
            {/* On phones an odd last card would stand alone in its row. */}
            {related.map((other) => <li key={other.id} className="max-md:nth-[2n+3]:last:hidden"><ProductCard product={other} sizes="(max-width: 767px) 50vw, 300px" /></li>)}
          </ul>
        </Section>
      )}

      <FrequentlyBoughtTogether currentProductSlug={product.slug} shown={related.map(({ slug }) => slug)} />
    </>
  );
}
