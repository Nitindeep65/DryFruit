import Link from "next/link";
import type { Product } from "@/lib/data";
import { festivalDay, todayInIndia, type Festival } from "@/lib/festivals";
import { shortName } from "@/lib/format";
import { findKind } from "@/lib/same-product";
import { cn } from "@/lib/utils";
import { HeroPicture } from "@/components/home/hero-picture";
import { Arch } from "@/components/site/arch";
import { ProductImage } from "@/components/site/product-image";
import { Container } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { LOOKS } from "./looks";
import { Decoration } from "./decoration";

/** The top of the home page while a festival runs. It takes the place of the usual one. */
export function FestivalHero({ festival, products, time }: { festival: Festival; products: Product[]; time: string }) {
  const { title, text, button, second, scene, colours, shelf } = festival;
  const Look = LOOKS[festival.look];
  const light = colours.words === "light";
  const day = festivalDay(festival, todayInIndia());
  const shown = [...new Set(shelf.slugs.flatMap((slug) => findKind(products, slug) ?? []))].slice(0, 3);

  return (
    <section data-banner className={cn("under-garland relative isolate overflow-hidden", light ? "text-cream" : "text-walnut")} style={{ background: colours.ground }}>
      {/* It lies over the picture, so only its own parts take the mouse. */}
      <Container className={cn("pointer-events-none relative z-20 pb-4 pt-24 sm:pt-28 sm:max-lg:[@media(max-height:500px)]:pt-22 lg:flex lg:items-center lg:py-0 *:pointer-events-auto", scene ? "lg:h-[calc(39vw+3rem)] lg:max-h-[45.5rem] lg:pt-12" : "lg:min-h-[36rem] lg:gap-12")}>
        <div className={cn("max-w-[34rem]", scene ? "lg:max-w-[25rem] xl:max-w-[33rem]" : "lg:flex-1")}>
          <h1 className="rise font-heading text-[2.625rem] leading-[1.06] sm:text-6xl lg:text-[3rem] xl:text-[4.5rem]">{title}</h1>
          <p className={cn("rise mt-4 max-w-md text-lg leading-relaxed [animation-delay:0.08s]", light ? "text-cream/90" : "text-walnut/90")}>{text}</p>
          <div className="rise mt-6 flex flex-wrap gap-3 [animation-delay:0.16s]">
            <Link href={button.href} className={buttonVariants({ variant: light ? "light" : "cta", size: "xl" })}>{button.label}</Link>
            {second && (
              <Link href={second.href} className={buttonVariants({ variant: "quiet", size: "xl", className: light ? "border-cream/50 bg-transparent text-cream hover:border-cream hover:bg-cream/10 hover:text-cream" : "border-walnut/45" })}>{second.label}</Link>
            )}
          </div>
          {day && (
            <p className={cn("mt-5 max-w-md text-sm leading-relaxed", light ? "text-cream/85" : "text-walnut/85")}>
              {festival.dayName ?? festival.name.split(" (")[0]} {festival.moon ? "is expected on" : "is on"} {day}. Orders arrive in {time}.
            </p>
          )}
        </div>
        {!scene && <Arches products={shown} accent={colours.accent} />}
      </Container>
      {scene && <HeroPicture garland scene={scene.name} alt={scene.alt} products={products} ground={colours.ground} />}
      <Decoration className={festival.look === "kites" ? "max-lg:hidden" : undefined}><Look /></Decoration>
    </section>
  );
}

/** Three products in the arches of a Kashmiri window. */
function Arches({ products, accent }: { products: Product[]; accent: string }) {
  // The first of the list is the one the festival is about, so it stands in the middle.
  const [main, left, right] = products;
  const row = [left, main, right].filter(Boolean);
  return (
    <ul className="mx-auto mt-8 flex max-w-xl items-end justify-center gap-3 pb-6 sm:gap-5 lg:mx-0 lg:mt-0 lg:w-[36rem] lg:max-w-none lg:shrink-0 lg:self-end lg:pb-0">
      {row.map((product) => (
        <li key={product.id} className={cn("min-w-0", product === main ? "flex-[1.35]" : "flex-1")}>
          <Link href={`/product/${product.slug}`} className="group block rounded-lg text-center">
            <Arch line={accent}>
              <ProductImage src={product.images[0]} alt="" category={product.category} sizes="(max-width: 1023px) 40vw, 260px" preload={product === main} className="transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105" />
            </Arch>
            <span className="mt-2 block min-h-10 text-sm font-semibold leading-5 underline-offset-4 group-hover:underline lg:mb-5">{shortName(product.name)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
