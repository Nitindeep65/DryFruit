"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Plus } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/data";
import { rupees, shortName } from "@/lib/format";
import { HEAPS } from "@/lib/scenes";
import { cn } from "@/lib/utils";
import { Container } from "@/components/site/section";
import { ProductPopup } from "./product-popup";

const HANDFUL = 30;
const handfulOf = ({ price, weight }: ProductVariant) => Math.round((price / weight) * HANDFUL);
const PACKS = ["Small pack", "Medium pack", "Large pack"];

/** Six heaps of 30 g on a table, each with what it costs. A larger pack makes the handful cheaper. */
export function Handful({ products }: { products: Product[] }) {
  const [size, setSize] = useState(0);
  const heaps = HEAPS.flatMap((heap) => {
    const product = products.find(({ slug }) => slug === heap.slug);
    const packs = product?.variants.filter(({ weightUnit }) => weightUnit === "g").sort((a, b) => a.weight - b.weight) ?? [];
    const pack = packs[Math.min(size, packs.length - 1)];
    return product && pack ? [{ ...heap, product, packs, pack, price: handfulOf(pack) }] : [];
  });
  const largerIsCheaper = heaps.every(({ packs }) => packs.length < 2 || handfulOf(packs[packs.length - 1]) < handfulOf(packs[0]));
  // An empty place on the table would look broken.
  if (heaps.length < HEAPS.length) return null;

  return (
    <section aria-labelledby="handful" className="overflow-hidden bg-[#351F12] pb-8 text-cream sm:pb-12">
      <Container className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-12 sm:pt-16 lg:pt-20">
        <div className="max-w-xl">
          <h2 id="handful" className="font-heading text-[1.75rem] leading-tight sm:text-4xl">What does a handful cost?</h2>
          <p className="mt-3 text-base leading-relaxed text-cream/85 sm:text-lg">A handful is about {HANDFUL} g.{largerIsCheaper && " In a larger pack it costs less."}</p>
        </div>
        <div role="group" aria-label="Price from the" className="flex w-full rounded-lg border border-cream/35 p-1 sm:w-auto">
          {PACKS.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === size}
              onClick={() => setSize(index)}
              className="min-h-11 flex-1 cursor-pointer sm:flex-none sm:whitespace-nowrap rounded-md px-2 text-sm font-semibold leading-tight text-cream outline-none transition-colors hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:bg-cream aria-pressed:text-walnut sm:px-4"
            >
              {label}
            </button>
          ))}
        </div>
      </Container>

      <div className="relative mx-auto mt-4 aspect-[3/4] max-w-[34rem] sm:mt-6 md:aspect-[16/9] md:max-w-[92rem]">
        <picture>
          <source media="(min-width: 768px)" srcSet="/home/handful-1200.webp 1200w, /home/handful-2000.webp 2000w" sizes="min(100vw, 1472px)" type="image/webp" />
          <source srcSet="/home/handful-phone-600.webp 600w, /home/handful-phone-900.webp 900w" sizes="(max-width: 543px) 100vw, 544px" type="image/webp" />
          {/* Two crops of one picture. next/image would load both. */}
          <img
            src="/home/handful-phone-600.webp"
            alt="Heaps of almonds, walnuts, cashews, dried apricots, dates and dried cherries on a wooden table"
            loading="lazy"
            decoding="async"
            className="size-full object-cover [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_88%,transparent)] sm:max-md:[mask-image:linear-gradient(to_bottom,transparent,black_10%,black_88%,transparent),linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] min-[92rem]:[mask-image:linear-gradient(to_bottom,transparent,black_10%,black_88%,transparent),linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          />
        </picture>
        <ul>
          {heaps.map(({ product, pack, price, wide, phone }) => (
            <li
              key={product.id}
              className="absolute left-(--px) top-(--py) -translate-x-1/2 -translate-y-1/2 md:left-(--wx) md:top-(--wy)"
              style={{ "--px": `${phone[0]}%`, "--py": `${phone[1]}%`, "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%` } as React.CSSProperties}
            >
              <Popover.Root>
                <Popover.Trigger
                  aria-label={`${shortName(product.name)}, ${pack.inStock ? `${rupees(price)} a handful` : "sold out"}`}
                  className="group flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-cream py-1.5 pl-3 pr-2 text-left text-walnut outline-none transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream data-popup-open:scale-105 lg:gap-3 lg:pl-4 lg:pr-3 [@media(hover:hover)]:hover:scale-105"
                >
                  <span className="leading-tight">
                    <span className="block whitespace-nowrap text-[0.8125rem] text-muted-foreground lg:text-sm">{shortName(product.name).replace(/^(Dried|Mamra|Mazafati) /, "").replace(/ Nuts$/, "s")}</span>
                    <span key={price} className={cn("block text-lg font-bold leading-tight tabular-nums lg:text-xl", size > 0 && "enter")}>{pack.inStock ? rupees(price) : "Sold out"}</span>
                  </span>
                  <Plus className="size-5 shrink-0 text-terracotta transition-transform duration-200 group-data-popup-open:rotate-45" strokeWidth={1.75} />
                </Popover.Trigger>
                <ProductPopup product={product} pack={pack} />
              </Popover.Root>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
