import { Popover } from "@base-ui/react/popover";
import type { Product, ProductVariant } from "@/lib/data";
import { ProductLine } from "@/components/site/product-line";

/** The small card that a bowl or heap in a picture opens. Goes inside a Popover.Root, after its trigger. */
export function ProductPopup({ product, pack }: { product: Product; pack?: ProductVariant }) {
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={4} collisionPadding={12} className="z-30">
        <Popover.Popup aria-label={product.name} className="w-[min(20rem,calc(100vw-1.5rem))] origin-(--transform-origin) rounded-xl border border-border bg-card p-3 text-walnut shadow-lg outline-none transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <ProductLine product={product} pack={pack} />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
