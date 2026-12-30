"use client";

import { Popover } from "@base-ui/react/popover";
import type { Product } from "@/lib/data";
import { rupees, shortName } from "@/lib/format";
import type { Spot } from "@/lib/scenes";
import { cn } from "@/lib/utils";
import css from "./home.module.css";
import { ProductPopup } from "./product-popup";

const priceOf = ({ variants }: Product) => {
  const pack = variants.find(({ inStock }) => inStock);
  return pack ? rupees(pack.price) : "Sold out";
};

/** A dot on each bowl of the picture. It opens the product, with its price and a button to add it. A mouse sees name and price before. */
export function HeroSpots({ spots }: { spots: (Spot & { product: Product })[] }) {
  return (
    <ul>
      {spots.map(({ product, wide, phone }, index) => (
        <li
          key={product.id}
          className="absolute left-(--px) top-(--py) z-20 -translate-x-1/2 -translate-y-1/2 lg:left-(--wx) lg:top-(--wy)"
          style={{ "--px": `${phone[0]}%`, "--py": `${phone[1]}%`, "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%` } as React.CSSProperties}
        >
          <Popover.Root>
            <Popover.Trigger aria-label={product.name} className={cn(css.dot, "group relative grid size-11 cursor-pointer place-items-center rounded-full outline-none")} style={{ animationDelay: `${1000 + index * 80}ms` }}>
              <span className="grid size-7 place-items-center rounded-full bg-cream/90 ring-1 ring-walnut/20 transition-transform duration-200 group-focus-visible:outline-2 group-focus-visible:outline-walnut group-data-popup-open:scale-110 [@media(hover:hover)]:group-hover:scale-110">
                <span className="size-2.5 rounded-full bg-terracotta" />
              </span>
              <span aria-hidden="true" className="pointer-events-none absolute bottom-full whitespace-nowrap rounded-lg bg-cream px-2.5 py-1.5 text-sm font-semibold text-walnut opacity-0 transition-[opacity,translate] duration-200 translate-y-1.5 group-data-popup-open:hidden [@media(hover:none)]:hidden group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {shortName(product.name)} <span className="font-bold tabular-nums text-terracotta">{priceOf(product)}</span>
              </span>
            </Popover.Trigger>
            <ProductPopup product={product} />
          </Popover.Root>
        </li>
      ))}
    </ul>
  );
}
