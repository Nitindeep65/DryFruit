"use client";

import Image from "next/image";
import { useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/data";
import { rupees } from "@/lib/format";
import { momentsWith } from "@/lib/moments";
import { useCart } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ProductLine } from "@/components/site/product-line";
import { bigTitle, Section } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import css from "./home.module.css";

/** The same few products, found by what they are for. `big` is for the landing page. */
export function Moments({ products, className, big }: { products: Product[]; className?: string; big?: boolean }) {
  const moments = momentsWith(products);
  const [chosen, setChosen] = useState(moments[0]?.id);
  // The picture that was open stays under the new one until that is drawn over it.
  const [before, setBefore] = useState<string>();
  if (moments.length === 0) return null;
  const choose = (id: string) => {
    setBefore(chosen);
    setChosen(id);
  };

  return (
    <Section className={cn("bg-sand", className)} aria-labelledby="moments">
      <Tabs.Root value={chosen} onValueChange={choose} className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-stretch xl:gap-x-20">
        {/* All pictures lie on top of each other, so the page does not jump. */}
        <div className="relative order-2 aspect-[4/3] overflow-clip rounded-xl bg-[#E9DCC8] sm:aspect-[2/1] lg:order-1 lg:row-span-2 lg:aspect-auto lg:min-h-[36rem]">
          {moments.map(({ id, picture, alt }, index) => (
            <Image
              key={id}
              src={picture}
              alt={id === chosen ? alt : ""}
              fill
              loading={index === 0 ? undefined : "lazy"}
              sizes="(max-width: 1023px) 100vw, 700px"
              className={cn("object-cover", id === chosen ? cn("z-20", before && css.wipe) : id === before ? "z-10" : "opacity-0")}
            />
          ))}
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <h2 id="moments" className={cn("text-walnut", big ? bigTitle : "font-heading text-[1.75rem] leading-tight sm:text-4xl")}>What is it for?</h2>
          <Tabs.List aria-labelledby="moments" className="no-scrollbar relative -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:-mx-1 lg:mt-6 lg:flex-wrap lg:px-1">
            {moments.map(({ id, name }) => (
              <Tabs.Tab
                key={id}
                value={id}
                className="relative z-10 h-11 shrink-0 cursor-pointer rounded-full border border-walnut/25 px-4 text-[0.9375rem] font-medium text-walnut outline-none transition-colors duration-200 hover:border-walnut/60 focus-visible:ring-3 focus-visible:ring-ring/50 data-active:border-transparent data-active:text-white"
              >
                {name}
              </Tabs.Tab>
            ))}
            {/* The dark pill slides to the chosen word. */}
            <Tabs.Indicator renderBeforeHydration className="absolute left-0 top-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-full bg-walnut transition-[translate,width] duration-250 ease-out" />
          </Tabs.List>
        </div>

        <div className="order-3 min-w-0 lg:min-h-[24rem]">
          {moments.map(({ id, tip, products }) => (
            <Tabs.Panel key={id} value={id} className="enter outline-none data-ending-style:hidden">
              <p className="max-w-lg text-pretty text-lg leading-relaxed text-walnut">{tip}</p>
              <ul className="mt-4 divide-y divide-walnut/15 border-y border-walnut/15">
                {products.map((product) => <li key={product.id} className="py-3"><ProductLine product={product} /></li>)}
              </ul>
              {products.length > 1 && <AddAll products={products} />}
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
    </Section>
  );
}

/** One pack of each, the smallest in stock, as the lines above show. Then the cart opens with all of them. */
function AddAll({ products }: { products: Product[] }) {
  const { addItem, setIsOpen } = useCart();
  const packs = products.flatMap((product) => {
    const pack = product.variants.find(({ inStock }) => inStock);
    return pack ? [{ product, pack }] : [];
  });
  const add = () => {
    packs.forEach(({ product, pack }) => addItem(product, pack, 1, null, false));
    setIsOpen(true);
  };
  return (
    <Button variant="cta" size="xl" className="mt-5 w-full tabular-nums sm:w-auto" data-count="add-to-cart" onClick={add}>
      <ShoppingBag /> Add {packs.length === 2 ? "both" : `all ${packs.length === 3 ? "three" : packs.length}`} · {rupees(packs.reduce((sum, { pack }) => sum + pack.price, 0))}
    </Button>
  );
}
