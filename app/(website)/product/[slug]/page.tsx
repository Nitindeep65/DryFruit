import type { Metadata } from "next";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { Banknote, MapPin, RotateCcw, Truck } from "lucide-react";
import type { Product } from "@/lib/data";
import { packSize, rupees } from "@/lib/format";
import { getProductBySlug as dbGetProductBySlug, listProducts } from "@/lib/persistence/products";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { findSameProduct, namesOfKinds } from "@/lib/same-product";
import { deliveryTexts, type ShopRules } from "@/lib/shop-rules";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { productData } from "@/lib/structured-data";
import { PostCard } from "@/components/blog/post-card";
import { postsAbout } from "@/lib/blog";
import { FestivalBadge } from "@/components/festival/festival-badge";
import { FrequentlyBoughtTogether } from "@/components/frequently-bought-together";
import { JsonLd } from "@/components/site/json-ld";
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

const groupLabel = (product: Product) => GROUPS.find(({ id }) => id === product.category)?.label ?? "Products";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };

  const { free } = deliveryTexts(await rulesForKeptPage());
  const [pack] = product.variants;
  const description = [
    product.shortDescription.replace(/\.$/, ""),
    `${packSize(pack)} for ${rupees(pack.price)}`,
    `${free}.`,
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

/** Those the shop pairs with this product first, then the rest of its group. */
function relatedTo(product: Product, all: Product[]) {
  const others = all.filter(({ slug }) => slug !== product.slug);
  const pairs = others.filter(({ slug }) => product.pairsWith?.includes(slug));
  const sameGroup = others.filter((other) => other.category === product.category);
  return [...new Set([...pairs, ...sameGroup, ...others])].slice(0, 4);
}

function promisesOf(rules: ShopRules) {
  const { free, fee, time, cod, returns } = deliveryTexts(rules);
  return [
    { icon: Truck, title: free, text: `${fee ? `${fee}. ` : ""}Arrives in ${time}.` },
    ...(cod ? [{ icon: Banknote, title: cod, text: undefined }] : []),
    { icon: RotateCcw, title: returns, text: "Damaged, wrong or not as described? Write to us." },
  ];
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    // An old link can hold the other address of the same food.
    const same = findSameProduct(await productsForKeptPage({ limit: 100 }), slug);
    if (same) redirect(`/product/${same.slug}`);
    notFound();
  }
  const group = SHOP_GROUPS.find(({ category }) => category === product.category);
  const all = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct);
  const related = relatedTo(product, all);
  const rules = await rulesForKeptPage();
  const articles = postsAbout(product.slug);
  const food = namesOfKinds([product]).toLowerCase();

  return (
    <>
      <JsonLd data={productData(product, rules)} />

      <Container className="pb-12 pt-3 sm:pt-5 lg:pb-16">
        <Breadcrumbs
          trail={[
            { href: "/shop", label: "Shop" },
            { href: group?.page ?? `/shop?category=${product.category}`, label: groupLabel(product) },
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

            <FestivalBadge product={product} className="mt-3 border border-border text-sm" />

            <BuyBox product={product} />

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {promisesOf(rules).map(({ icon: Icon, title, text }) => (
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

          <DetailSections product={product} rules={rules} />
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

      {articles.length > 0 && (
        <Section className="border-t border-border" aria-labelledby="read">
          <SectionHeading id="read" title={food ? `Good to know about ${food}` : "Good to know"} link={{ href: "/blog", label: "All articles" }} />
          <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-3">{articles.map((post) => <li key={post.slug} className="md:max-xl:nth-3:hidden"><PostCard post={post} look="row" /></li>)}</ul>
        </Section>
      )}

      <FrequentlyBoughtTogether currentProductSlug={product.slug} shown={related.map(({ slug }) => slug)} />
    </>
  );
}
