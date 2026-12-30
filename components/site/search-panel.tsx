"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { packSize, rupees } from "@/lib/format";
import { popularSearches, searchProducts } from "@/lib/product-search";
import { useShopProducts } from "@/lib/store";
import { ProductImage } from "@/components/site/product-image";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/** Search from any page: shows matching products while typing, Enter opens the shop with the words. */
export function SearchPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [text, setText] = useState("");
  const words = useDeferredValue(text.trim());
  const router = useRouter();
  const products = useShopProducts();
  const found = words ? searchProducts(products, words) : [];
  const close = () => onOpenChange(false);

  const showAll = (query: string) => {
    close();
    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="top" className="max-h-dvh gap-0 overflow-y-auto bg-background">
        <SheetTitle className="sr-only">Search</SheetTitle>
        <div className="mx-auto w-full max-w-2xl px-4 pb-6 pt-4 sm:pt-8">
          <form role="search" onSubmit={(event) => { event.preventDefault(); showAll(text.trim()); }} className="relative mr-12 sm:mr-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-earth" />
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input
              id="site-search"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoFocus
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Almonds, akhrot, honey…"
              className="h-12 w-full rounded-lg border border-walnut/30 bg-card pl-11 pr-3 text-base text-walnut outline-none placeholder:text-muted-foreground focus-visible:border-walnut focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:appearance-none"
            />
          </form>

          {!words ? (
            <div className="mt-5">
              <p className="text-sm font-semibold text-muted-foreground">Often searched</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {popularSearches.map((word) => (
                  <button key={word} type="button" onClick={() => setText(word)} className="h-11 rounded-full border border-walnut/25 px-4 text-sm font-medium text-walnut hover:border-walnut/60">
                    {word}
                  </button>
                ))}
              </div>
            </div>
          ) : found.length > 0 ? (
            <ul className="mt-4 divide-y divide-border" aria-label={`Products for ${words}`}>
              {found.slice(0, 6).map((product) => (
                <li key={product.id}>
                  <Link href={`/product/${product.slug}`} onClick={close} className="flex items-center gap-4 py-3 hover:bg-walnut/5">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                      <ProductImage src={product.images[0]} alt="" category={product.category} sizes="64px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug text-walnut">{product.name}</span>
                      <span className="block text-sm leading-snug text-muted-foreground">{product.origin}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-semibold tabular-nums text-walnut">{rupees(product.variants[0].price)}</span>
                      <span className="block text-sm text-muted-foreground">{packSize(product.variants[0])}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-base text-muted-foreground" role="status">
              Nothing matches “{words}”.{" "}
              <button type="button" onClick={() => showAll("")} className="font-semibold text-terracotta underline underline-offset-4">See all products</button>
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
