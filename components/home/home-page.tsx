import Link from "next/link";
import type { Product } from "@/lib/data";
import type { Festival } from "@/lib/festivals";
import { SHOP } from "@/lib/shop-facts";
import { BlogTeaser } from "@/components/home/blog-teaser";
import { FestivalHero } from "@/components/festival/festival-hero";
import { PersonalizedRecommendations } from "@/components/personalized-recommendations";
import { ProductCard } from "@/components/product-card";
import { Origins } from "@/components/site/origins";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { BoxBuilder } from "./box-builder";
import { Groups } from "./groups";
import { Handful } from "./handful";
import { HeroPicture } from "./hero-picture";
import { Moments } from "./moments";
import { Promises } from "./promises";
import { Questions } from "./questions";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SHOP.url}/#shop`,
  name: SHOP.name,
  url: SHOP.url,
  logo: `${SHOP.url}/logo.png`,
  email: SHOP.email,
  areaServed: "IN",
  address: { "@type": "PostalAddress", addressRegion: "Jammu & Kashmir", addressCountry: "IN" },
};

const websiteSchema = { "@context": "https://schema.org", "@type": "WebSite", name: SHOP.name, url: SHOP.url };

/** The landing page. While a festival runs, its banner takes the top and its products come first. */
export function HomePage({ products, festival }: { products: Product[]; festival: Festival | null }) {
  const place = (product: Product) => {
    const inFestival = festival ? festival.shelf.slugs.indexOf(product.slug) : -1;
    return inFestival >= 0 ? inFestival - 100 : product.isBestseller ? 0 : 1;
  };
  const first = [...products].sort((a, b) => place(a) - place(b)).slice(0, 8);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationSchema, websiteSchema]) }} />

      {festival ? <FestivalHero festival={festival} products={products} /> : <Hero products={products} />}
      <Promises />

      <Section className="lg:pt-16">
        <SectionHeading title={festival?.shelf.title ?? "Start with these"} link={{ href: "/shop", label: "See all products" }} />
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
          {first.map((product) => <li key={product.id} className="reveal max-lg:nth-[n+7]:hidden"><ProductCard product={product} morph /></li>)}
        </ul>
      </Section>

      <Groups />

      {/* The first and last need a signed-in shopper. Each hides itself when it has nothing to show. */}
      <PersonalizedRecommendations type="reorder" limit={4} />

      <Moments products={products} />
      <Handful products={products} />
      <BoxBuilder products={products} />
      <Origins products={products} more={{ href: "/why-us", label: "Read our story" }} />

      <PersonalizedRecommendations type="personalized" limit={4} />
      <BlogTeaser />
      <Questions />
    </>
  );
}

function Hero({ products }: { products: Product[] }) {
  return (
    <section className="relative overflow-hidden bg-[#E5D7C3]">
      <Container className="relative z-10 pb-2 pt-8 sm:pt-12 lg:flex lg:h-[39vw] lg:max-h-[42.5rem] lg:items-center lg:py-0">
        <div className="max-w-[34rem] lg:max-w-[25rem] xl:max-w-[34rem]">
          <h1 className="font-heading text-[2.5rem] leading-[1.08] text-walnut sm:text-6xl lg:text-[2.875rem] xl:text-[4.125rem]">
            Walnuts and almonds from the Kashmir valley
          </h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-earth-dark">
            With the dried fruits and honey that belong on the same table. Tap a bowl to see what is in it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className={buttonVariants({ variant: "cta", size: "xl" })}>Shop dry fruits</Link>
            <Link href="/gifting" className={buttonVariants({ variant: "quiet", size: "xl" })}>Send a gift</Link>
          </div>
        </div>
      </Container>
      <HeroPicture scene="table" alt="Bowls of walnuts, almonds, cashews, dates, dried cherries and apricots on a linen cloth" products={products} />
    </section>
  );
}
