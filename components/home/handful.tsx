"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Plus } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/data";
import { packSize, rupees, shortName } from "@/lib/format";
import { cn } from "@/lib/utils";
import { bigTitle, Container } from "@/components/site/section";
import css from "./home.module.css";
import { ProductPopup } from "./product-popup";

const HANDFUL = 30;
/**
 * Pictures of about 30 g, by the product's address. Each shows a true amount, so another size or sort needs its
 * own: W240 cashews are 16 to 30 g, W320 are 21, and three Medjool dates weigh far more than the three dates here.
 */
const PICTURES: Record<string, string> = {
  "kashmiri-mamra-almonds": "almonds", "kashmiri-almonds": "almonds", "kashmiri-walnuts": "walnuts",
  "premium-cashew-nuts": "cashews", "premium-whole-cashews-w320": "cashews-w320",
  "kashmiri-dried-apricots": "apricots", "kashmiri-mazafati-dates": "dates", "kashmiri-dried-shahi-cherries": "cherries",
};

const grams = ({ weight, weightUnit }: ProductVariant) => (weightUnit === "kg" ? weight * 1000 : weightUnit === "g" ? weight : 0);
const handfulOf = (pack: ProductVariant) => Math.round((pack.price / grams(pack)) * HANDFUL);
const SIZES = [{ label: "Small pack", at: 0 }, { label: "Medium pack", at: 0.5 }, { label: "Large pack", at: 1 }];

/** Heaps of 30 g on a wooden table, each with what it costs. A larger pack makes the handful cheaper. */
export function Handful({ products }: { products: Product[] }) {
  const [size, setSize] = useState(0);
  const heaps = Object.entries(PICTURES).flatMap(([slug, picture]) => {
    const product = products.find((each) => each.slug === slug);
    // A price of less than a rupee cannot be told in whole ones.
    const packs = product?.variants.filter((pack) => grams(pack) > 0 && handfulOf(pack) > 0).sort((a, b) => grams(a) - grams(b)) ?? [];
    const pack = packs[Math.round(SIZES[size].at * (packs.length - 1))];
    return product && pack ? [{ product, picture, packs, pack, price: handfulOf(pack) }] : [];
  });
  if (heaps.length < 2) return null;
  const choice = heaps.some(({ packs }) => packs.length > 1);
  const largerIsCheaper = choice && heaps.every(({ packs }) => packs.length < 2 || handfulOf(packs[packs.length - 1]) < handfulOf(packs[0]));
  const many = heaps.length;

  return (
    <section aria-labelledby="handful" className="overflow-clip bg-[#351F12] py-12 text-cream sm:py-16 lg:py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div className="max-w-2xl">
            <h2 id="handful" className={bigTitle}>What does a handful cost?</h2>
            <p className="mt-3 text-base leading-relaxed text-cream/85 sm:text-lg">A handful is about {HANDFUL} g, as you see it here.{largerIsCheaper && " In a larger pack it costs less."}</p>
          </div>
          {choice && (
            <div role="group" aria-label="Price from the" className="relative grid w-full grid-cols-3 rounded-lg border border-cream/35 p-1 sm:w-auto">
              <span aria-hidden="true" className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-cream transition-transform duration-250 ease-out" style={{ transform: `translateX(${size * 100}%)` }} />
              {SIZES.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={index === size}
                  onClick={() => setSize(index)}
                  className="relative min-h-11 cursor-pointer rounded-md px-2 text-sm font-semibold leading-tight text-cream outline-none transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:text-walnut sm:whitespace-nowrap sm:px-5"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* The pictures share one table, with only the joints of the boards between them. */}
        <ul className={cn("mt-8 grid grid-cols-2 gap-0.5 overflow-clip rounded-2xl lg:mt-10", many === 4 ? "lg:grid-cols-4" : many !== 2 && "lg:grid-cols-3")}>
          {heaps.map((heap, index) => <Heap key={heap.product.id} {...heap} wide={many % 2 === 1 && index === 0} pair={many === 2} changed={size > 0} />)}
        </ul>
      </Container>
    </section>
  );
}

/** `wide` fills a row of its own on a phone. `pair` is one of only two. `changed` lets the price roll. */
function Heap({ product, picture, pack, price, wide, pair, changed }: { product: Product; picture: string; pack: ProductVariant; price: number; wide: boolean; pair: boolean; changed: boolean }) {
  const plate = useRef<HTMLSpanElement>(null);
  return (
    <li className={cn(wide && "col-span-2 lg:col-span-1")}>
      <Popover.Root>
        <Popover.Trigger
          aria-label={`${shortName(product.name)}, ${pack.inStock ? `${rupees(price)} a handful` : "sold out"}`}
          className="group relative flex size-full cursor-pointer flex-col overflow-clip text-left outline-none"
        >
          <span className={cn("relative block overflow-clip", wide ? "aspect-[2/1] lg:aspect-square" : "aspect-square", pair && "lg:aspect-[16/10]")}>
            <Image src={`/products/${picture}-handful.jpg`} alt="" fill sizes={pair ? "(max-width: 1023px) 60vw, 620px" : wide ? "(max-width: 1023px) 100vw, 420px" : "(max-width: 1023px) 50vw, 420px"} className="object-cover object-[50%_40%] transition-transform duration-700 ease-out group-data-popup-open:scale-105 [@media(hover:hover)]:group-hover:scale-105" />
          </span>
          {/* On a phone the price stands under the heap, so it does not cover it. */}
          <span ref={plate} className="flex flex-1 items-center justify-between gap-2 bg-cream py-2.5 pl-3 pr-2 text-walnut group-focus-visible:outline-2 group-focus-visible:-outline-offset-4 group-focus-visible:outline-terracotta sm:absolute sm:bottom-4 sm:left-4 sm:min-w-52 sm:rounded-lg sm:pl-4 sm:pr-3">
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-medium leading-snug">{shortName(product.name)}</span>
              <span key={price} className={cn(changed && css.roll, "block text-xl font-bold leading-tight tabular-nums sm:text-2xl")}>{pack.inStock ? rupees(price) : "Sold out"}</span>
              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground sm:text-sm">{Math.floor(grams(pack) / HANDFUL)} handfuls in {packSize(pack)}</span>
            </span>
            <Plus className="size-5 shrink-0 self-end text-terracotta transition-transform duration-200 group-data-popup-open:rotate-45 sm:size-6" strokeWidth={1.75} />
          </span>
        </Popover.Trigger>
        <ProductPopup product={product} pack={pack} anchor={plate} />
      </Popover.Root>
    </li>
  );
}
