import { Popover } from "@base-ui/react/popover";
import type { Product, ProductVariant } from "@/lib/data";
import { ProductLine } from "@/components/site/product-line";

/** Room for the header and for the bar at the foot of phones, so the card never opens behind them. */
const CLEAR = { top: 76, bottom: 76, left: 12, right: 12 };

/**
 * The small card that a bowl or heap in a picture opens. Goes inside a Popover.Root, after its trigger.
 * `anchor` is the part of a large trigger that it stands beside.
 */
export function ProductPopup({ product, pack, anchor }: { product: Product; pack?: ProductVariant; anchor?: React.RefObject<Element | null> }) {
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={4} collisionPadding={CLEAR} anchor={anchor} className="z-30">
        <Popover.Popup aria-label={product.name} className="w-[min(20rem,calc(100vw-1.5rem))] origin-(--transform-origin) rounded-xl border border-border bg-card p-3 text-walnut shadow-lg outline-none transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <ProductLine product={product} pack={pack} />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
