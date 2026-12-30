"use client";

import Link from "next/link";
import { useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/data";
import { isSameKind } from "@/lib/same-product";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { Container, TextLink } from "@/components/site/section";

/**
 * Where a product stands in the drawing: percent from the left and from the top.
 * It is a landscape, not a map: high places stand high, far ones stand far.
 */
const PLACES: Record<string, [x: number, y: number]> = {
  "kashmiri-mamra-almonds": [9, 71],
  "kashmiri-walnuts": [21, 64],
  "kashmiri-dried-shahi-cherries": [32, 73],
  "kashmiri-wild-mountain-honey": [40, 47],
  "kashmiri-dried-apricots": [54, 40],
  "kashmiri-pure-shilajit": [69, 22],
  "premium-cashew-nuts": [80, 74],
  "kashmiri-mazafati-dates": [92, 58],
};

/** `more` is a link under the product, for pages other than the story itself. `current` is the product whose page this is. */
export function Origins({ products, more, current }: { products: Product[]; more?: { href: string; label: string }; current?: string }) {
  const listed: { product: Product; spot: (typeof PLACES)[string] }[] = [];
  // The product of this page first, because every spot holds only one.
  for (const product of [...products].sort((a, b) => Number(b.slug === current) - Number(a.slug === current))) {
    const spot = product.origin && PLACES[Object.keys(PLACES).find((known) => isSameKind(known, product.slug)) ?? ""];
    if (spot && !listed.some((other) => other.spot === spot)) listed.push({ product, spot });
  }
  listed.sort((a, b) => a.spot[0] - b.spot[0]);
  const [chosen, setChosen] = useState(listed.find(({ product }) => product.slug === (current ?? "kashmiri-walnuts"))?.product.slug ?? listed[0]?.product.slug);
  const here = listed.find(({ product }) => product.slug === current)?.product;
  if (listed.length === 0 || (current && !here)) return null;

  return (
    <section id="origins" className="scroll-mt-16 overflow-hidden bg-deodar text-cream" aria-labelledby="origins-title">
      <Container className="pt-12 sm:pt-16 lg:pt-20">
        <div className="max-w-2xl">
          <h2 id="origins-title" className="font-heading text-[1.75rem] leading-tight sm:text-4xl">{here ? `From ${here.origin}` : "We name the place, even when it is not Kashmir"}</h2>
          <p className="mt-3 text-base leading-relaxed text-cream/85 sm:text-lg">
            {here ? "Choose another place to see what comes from there." : "Walnuts grow in the valley. Cashews do not. Choose a place to see what comes from there."}
          </p>
        </div>
      </Container>

      <Tabs.Root value={chosen} onValueChange={setChosen} className="relative mt-4 lg:mt-0">
        <div className="relative h-60 sm:h-80 lg:h-[27rem]">
          <Landscape />
          <Container className="relative h-full">
            <Tabs.List aria-label="Places" className="absolute inset-x-4 inset-y-0 sm:inset-x-6 lg:inset-x-8">
              {listed.map(({ product, spot: [x, y] }) => (
                <Tabs.Tab
                  key={product.slug}
                  value={product.slug}
                  className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full outline-none data-active:z-10"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <span className="size-3.5 rounded-full border-2 border-deodar bg-gold ring-2 ring-gold transition-all duration-200 group-hover:scale-125 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-cream group-data-active:size-6 group-data-active:border-4 group-data-active:bg-terracotta group-data-active:ring-cream" />
                  <span className={cn(
                    "pointer-events-none absolute top-full w-max max-w-32 text-center text-sm font-semibold leading-tight max-lg:sr-only group-data-active:text-gold",
                    "[text-shadow:0_1px_3px_#24331D]"
                  )}>
                    {product.origin.replace(/, (Kashmir|Ladakh|India|Iran)$/, "")}
                  </span>
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Container>
        </div>

        <Container className="relative pb-12 sm:pb-16 lg:pb-20">
          {listed.map(({ product }) => (
            <Tabs.Panel key={product.slug} value={product.slug} className="outline-none">
              {product.slug !== current && <Link href={`/product/${product.slug}`} className="enter group flex items-center gap-4 rounded-xl bg-cream p-3 text-walnut sm:gap-6 sm:p-4">
                <span className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-sand sm:h-32 sm:w-48">
                  <ProductImage src={product.images[0]} alt="" category={product.category} sizes="192px" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-terracotta">{product.origin}</span>
                  <span className="mt-0.5 block font-heading text-xl leading-tight sm:text-3xl">{product.name}</span>
                  <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground max-sm:hidden sm:text-base">{product.shortDescription}</span>
                </span>
                <ArrowRight className="mr-1 size-5 shrink-0 text-terracotta transition-transform group-hover:translate-x-1 sm:mr-4 sm:size-6" />
              </Link>}
            </Tabs.Panel>
          ))}
          {more && <TextLink href={more.href} className="mt-3 text-gold">{more.label}</TextLink>}
        </Container>
      </Tabs.Root>
    </section>
  );
}

/** Paper-cut ridges from the orchards up to Ladakh, then down to the coast and out to the desert. */
function Landscape() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* The drawing stretches with the screen, so the sun stands outside it to stay round. */}
      <span className="absolute left-[78%] top-[12%] size-12 rounded-full bg-gold/90 sm:size-16 lg:size-24" />
      <svg viewBox="0 0 1440 430" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d="M0 250 120 196l86 34 112-92 92 70 96-104 88 66 116-112 62 44 98-90 84 98 70-34 110 88 96 40 110 60 100 6v274H0Z" fill="#354A2D" />
      <path d="m846 70-62 58 34-8 24 16 28-20 44 12Zm-250-6-52 58 30-10 22 14 24-18 34 12ZM418 142l-46 40 26-6 18 10 20-12 26 8Z" fill="#EFE9DD" opacity=".85" />
      <path d="M0 312c96-40 168-52 262-22 84 26 142-46 236-60 80-12 132 22 212 6 92-18 150-62 236-24 70 30 108 92 214 104 104 12 178-16 280-6v120H0Z" fill="#415938" />
      <path d="M0 356c130-46 246-34 356-8 120 28 214-20 342-16 118 4 196 50 316 48 90-2 128-30 214-30 80 0 130 20 212 14v66H0Z" fill="#4D693F" />
      {/* the coast */}
      <path d="M1010 398c60-22 118-30 190-26 56 4 84 18 110 26 20 8 60 14 130 6v26H1010Z" fill="#7FA3A0" />
      <path d="M1036 408c30-6 60-6 90 0m24-10c26-6 54-6 82 0" stroke="#D9E5DF" strokeWidth="2.500" fill="none" strokeLinecap="round" opacity=".8" />
      {/* the desert */}
      <path d="M1226 330c60-34 128-46 214-34v104c-70 8-120 2-160-14-40-14-60-34-54-56Z" fill="#C99A62" />
      <path d="M1262 352c56-24 116-30 178-22" stroke="#A97B47" strokeWidth="2.500" fill="none" />
      {[[1396, 306, 1], [1424, 318, 0.8]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#2F4527" strokeWidth="4" strokeLinecap="round"><path d="M0 0c3-20 2-36 0-52" stroke="#6E4A2C" strokeWidth="5" /><path d="M0-52c-8-12-20-14-30-6M0-52c8-12 20-14 30-6M0-52c-12-4-22 2-26 14M0-52c12-4 22 2 26 14M0-52c-2-10-8-16-16-18M0-52c2-10 8-16 16-18" /></g>
      ))}
      {/* orchards */}
      {[[60, 372], [96, 384], [150, 366], [222, 372], [268, 384], [356, 380], [404, 392], [470, 386], [548, 374]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}><path d="M0 0v20" stroke="#5B3B22" strokeWidth="5" /><circle r={15 + (i % 3) * 3} cy="-8" fill={i % 2 ? "#35502C" : "#2C4424"} /><circle r="2.500" cx="-5" cy="-10" fill="#D4A574" /><circle r="2.500" cx="6" cy="-4" fill="#D4A574" /></g>
      ))}
      <path d="M0 430v-22c180-20 330-4 470 4 170 10 300-8 430 2 60 4 100 10 130 16Z" fill="#24331D" />
      </svg>
    </div>
  );
}
