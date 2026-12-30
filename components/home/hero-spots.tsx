"use client";

import { Popover } from "@base-ui/react/popover";
import type { Product } from "@/lib/data";
import type { Spot } from "@/lib/scenes";
import { ProductPopup } from "./product-popup";

/** A dot on each bowl of the picture. It opens the product, with its price and a button to add it. */
export function HeroSpots({ spots }: { spots: (Spot & { product: Product })[] }) {
  return (
    <ul>
      {spots.map(({ product, wide, phone }) => (
        <li
          key={product.id}
          className="absolute left-(--px) top-(--py) z-20 -translate-x-1/2 -translate-y-1/2 lg:left-(--wx) lg:top-(--wy)"
          style={{ "--px": `${phone[0]}%`, "--py": `${phone[1]}%`, "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%` } as React.CSSProperties}
        >
          <Popover.Root>
            <Popover.Trigger aria-label={product.name} className="group grid size-11 cursor-pointer place-items-center rounded-full outline-none">
              <span className="grid size-7 place-items-center rounded-full bg-cream/90 ring-1 ring-walnut/20 transition-transform duration-200 group-focus-visible:outline-2 group-focus-visible:outline-walnut group-data-popup-open:scale-110 [@media(hover:hover)]:group-hover:scale-110">
                <span className="size-2.5 rounded-full bg-terracotta" />
              </span>
            </Popover.Trigger>
            <ProductPopup product={product} />
          </Popover.Root>
        </li>
      ))}
    </ul>
  );
}
