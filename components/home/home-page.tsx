import Link from "next/link";
import { foodsForBowls } from "@/lib/bowl-foods";
import type { Product } from "@/lib/data";
import type { Festival } from "@/lib/festivals";
import type { FrontWords } from "@/lib/front-words";
import { findKind } from "@/lib/same-product";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts, type ShopRules } from "@/lib/shop-rules";
import { cn } from "@/lib/utils";
import { BlogTeaser } from "@/components/home/blog-teaser";
import { FestivalHero } from "@/components/festival/festival-hero";
import { PersonalizedRecommendations } from "@/components/personalized-recommendations";
import { ProductCard } from "@/components/product-card";
import { JsonLd } from "@/components/site/json-ld";
import { HowMuch } from "@/components/how-much";
import { bigTitle, Container, Section, SectionHeading, TextLink } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { BoxBuilder } from "./box-builder";
import { Evening } from "./evening";
import { Groups } from "./groups";
import { Handful } from "./handful";
import { HeroPicture } from "./hero-picture";
import { Journey } from "./journey";
import { FarSheet, MiddleSheet, NearSheet } from "./journey-scene";
import journey from "./journey.module.css";
import { Moments } from "./moments";
import { Promises } from "./promises";
import { Questions } from "./questions";

const organizationSchema = ({ email, phone }: ShopRules) => ({
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SHOP.url}/#shop`,
  name: SHOP.name,
  url: SHOP.url,
  logo: `${SHOP.url}/logo.png`,
  email,
  ...(phone && { telephone: phone }),
  areaServed: "IN",
  address: { "@type": "PostalAddress", addressRegion: "Jammu & Kashmir", addressCountry: "IN" },
});

const websiteSchema = { "@context": "https://schema.org", "@type": "WebSite", name: SHOP.name, url: SHOP.url };

/** The landing page. While a festival runs, its banner takes the top and its products come first. Without one, `front` has the words of the owner. */
export function HomePage({ products, festival, rules, front }: { products: Product[]; festival: Festival | null; rules: ShopRules; front: FrontWords }) {
  const ofFestival = festival?.shelf.slugs.map((slug) => findKind(products, slug)) ?? [];
  const place = (product: Product) => {
    const inFestival = ofFestival.indexOf(product);
    return inFestival >= 0 ? inFestival - 100 : product.isBestseller ? 0 : 1;
  };
  const first = [...products].sort((a, b) => place(a) - place(b)).slice(0, 8);

  return (
    <>
      <JsonLd data={[organizationSchema(rules), websiteSchema]} />

      {festival ? <FestivalHero festival={festival} products={products} time={deliveryTexts(rules).time} /> : <Hero products={products} front={front} />}
      <Promises rules={rules} />

      {first.length > 0 && (
        <Section className="lg:pt-16">
          <SectionHeading big mark title={festival?.shelf.title ?? "Start with these"} link={{ href: "/shop", label: "See all products" }} />
          <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10", first.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3")}>
            {first.map((product) => <li key={product.id} className="reveal max-lg:nth-[n+7]:hidden"><ProductCard product={product} morph /></li>)}
          </ul>
        </Section>
      )}

      <Groups products={products} />

      {/* The first and last need a signed-in shopper. Each hides itself when it has nothing to show. */}
      <PersonalizedRecommendations type="reorder" limit={4} />

      <Moments products={products} big />
      <Handful products={products} />
      <HowMuchPart products={products} />
      <BoxBuilder products={products} />
      <Journey products={products} sheets={<><FarSheet className={journey.sheet} /><MiddleSheet className={journey.sheet} /><NearSheet className={journey.sheet} /></>} />

      <PersonalizedRecommendations type="personalized" limit={4} />
      <BlogTeaser />
      <Questions products={products} />
      <Evening scene={festival?.scene?.name === "evening" ? "table" : "evening"} />
    </>
  );
}

/** On the same table as the handfuls above it, with a line between them. */
function HowMuchPart({ products }: { products: Product[] }) {
  if (foodsForBowls(products).length === 0) return null;
  return (
    <section aria-labelledby="how-much" className="bg-[#351F12] pb-12 text-cream sm:pb-16 lg:pb-24">
      <Container>
        <div className="border-t border-cream/20 pt-12 sm:pt-16 lg:pt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-2 sm:mb-8 lg:mb-10">
            <div className="max-w-2xl">
              <h2 id="how-much" className={bigTitle}>How much do you need?</h2>
              <p className="mt-3 text-base leading-relaxed text-cream/85 sm:text-lg">Say how many you are. We work out the amount and the packs that cost least.</p>
            </div>
            <TextLink href="/dry-fruit-calculator" className="text-gold">Amounts for weddings and gifts</TextLink>
          </div>
          <HowMuch products={products} />
        </div>
      </Container>
    </section>
  );
}

/** The colour of the linen at the edge of the picture. */
const GROUND = "#E5D7C3";

function Hero({ products, front }: { products: Product[]; front: FrontWords }) {
  return (
    <section className="relative isolate overflow-hidden" style={{ background: GROUND }}>
      <Container className="pointer-events-none relative z-20 pb-2 pt-8 *:pointer-events-auto sm:pt-12 lg:flex lg:h-[39vw] lg:max-h-[42.5rem] lg:items-center lg:py-0">
        <div className="max-w-[34rem] lg:max-w-[25rem] xl:max-w-[34rem]">
          <h1 className="rise font-heading text-[2.625rem] leading-[1.06] text-walnut [overflow-wrap:anywhere] sm:text-6xl lg:text-[2.875rem] xl:text-[4.125rem]">
            {front.title}
          </h1>
          <p className="rise mt-4 max-w-md text-lg leading-relaxed text-earth-dark [animation-delay:0.08s]">
            {front.text}
          </p>
          <div className="rise mt-6 flex flex-wrap gap-3 [animation-delay:0.16s]">
            <Link href={front.buttonTo} className={buttonVariants({ variant: "cta", size: "xl" })}>{front.button}</Link>
            {front.second && <Link href={front.secondTo} className={buttonVariants({ variant: "quiet", size: "xl" })}>{front.second}</Link>}
          </div>
        </div>
      </Container>
      <HeroPicture scene="table" alt="Bowls of walnuts, almonds, cashews, dates, dried cherries and apricots on a linen cloth" products={products} ground={GROUND} />
    </section>
  );
}
