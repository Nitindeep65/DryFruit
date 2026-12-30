"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/data";
import { packSize, rupees, shortName } from "@/lib/format";
import { cameraAt, stopsOf, wayBetween } from "@/lib/journey";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { Container, TextLink } from "@/components/site/section";
import css from "./journey.module.css";

const WIDE = 7400; // the near sheet with both of its edges, see WORLD in journey-scene.tsx
const LONG = "(min-height: 34rem) and (prefers-reduced-motion: no-preference)";

/**
 * From place to place: while the page scrolls, the landscape passes by and stops where a product comes
 * from. A tap on a sign goes there too, also with the arrow keys. On low screens, and for people who
 * want less movement, nothing is held in place and only the signs move it. `sheets` is the drawing,
 * the farthest first.
 */
export function Journey({ products, sheets }: { products: Product[]; sheets: React.ReactNode }) {
  const stops = useMemo(() => stopsOf(products), [products]);
  const { length, ends } = useMemo(() => wayBetween(stops), [stops]);
  const [chosen, setChosen] = useState(0);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const long = stops.length > 1;

  useEffect(() => {
    const outer = section.current, inner = stage.current;
    if (!outer || !inner || !long) return;
    const media = matchMedia(LONG);
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (!media.matches) return;
      const way = outer.offsetHeight - inner.offsetHeight;
      const done = Math.min(1, Math.max(0, (inner.getBoundingClientRect().top - outer.getBoundingClientRect().top) / way));
      const { x, nearest } = cameraAt(done, stops, ends);
      inner.style.setProperty("--cam", x.toFixed(1));
      setChosen(nearest);
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    // Listens only while it is near the screen.
    const watcher = new IntersectionObserver(([entry]) => {
      window[entry.isIntersecting ? "addEventListener" : "removeEventListener"]("scroll", ask, { passive: true } as AddEventListenerOptions);
      ask();
    }, { rootMargin: "50% 0px" });
    watcher.observe(outer);
    window.addEventListener("resize", ask);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [stops, ends, long]);

  if (stops.length === 0) return null;

  /** Coming back to the browser tab gives the last sign the focus again. That must not move the page: only a tap, or a step from another sign, does. */
  const choose = (index: number, { event }: { event: Event }) => {
    const from = event instanceof FocusEvent ? event.relatedTarget : undefined;
    if (from === undefined || (from instanceof Element && from.closest("#origins [role=tab]"))) goTo(index);
  };
  const goTo = (index: number) => {
    const outer = section.current!, inner = stage.current!;
    if (long && matchMedia(LONG).matches) {
      const top = outer.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(inner).top);
      scrollTo({ top: top + ends[index] * (outer.offsetHeight - inner.offsetHeight), behavior: "smooth" });
    } else {
      inner.style.setProperty("--cam", String(stops[index].x));
      setChosen(index);
    }
  };
  const last = stops[stops.length - 1].x;
  const title = !long || last < 2000 ? "Where the harvest grows" : `From the valley to the ${last < 3000 ? "high mountains" : last < 4000 ? "desert" : "coast"}`;

  return (
    <section
      ref={section}
      id="origins"
      data-long={long || undefined}
      aria-labelledby="origins-title"
      className={cn(css.section, "relative scroll-mt-16 bg-deodar text-cream lg:scroll-mt-18")}
      style={{ "--way": Math.round(length * 46) } as React.CSSProperties}
    >
      <Tabs.Root value={chosen} onValueChange={choose} className="h-full">
        <div ref={stage} className={css.stage} style={{ "--cam": stops[0].x } as React.CSSProperties}>
          <div className="absolute inset-0" aria-hidden="true">{sheets}</div>

          <Container className="relative z-10 grid gap-x-12 gap-y-5 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_25rem] lg:pt-14">
            <div>
              <h2 id="origins-title" className="max-w-2xl font-heading text-[1.875rem] leading-[1.12] sm:text-5xl lg:text-[3.25rem]">{title}</h2>
              <p className="mt-3 max-w-lg text-pretty text-base leading-relaxed text-cream/85 sm:text-lg [@media(max-height:44rem)]:max-lg:hidden">Walnuts like a cool valley, dates want a hot desert. {long ? <><span className={css.scrolls}>Scroll along, or tap a sign,</span><span className={css.taps}>Tap a sign</span> to see where each one grows.</> : "This is where ours grow."}</p>
              <TextLink href="/why-us" className="mt-1 text-gold max-lg:hidden">Read our story</TextLink>
            </div>
            <div className="lg:pt-2">
              {stops.map(({ product }, index) => (
                <Tabs.Panel key={product.slug} value={index} className="outline-none">
                  <PlaceCard product={product} />
                </Tabs.Panel>
              ))}
            </div>
          </Container>

          <Tabs.List aria-label="Places" activateOnFocus className={cn(css.signs, "z-10")} style={{ "--depth": 1, "--wide": WIDE } as React.CSSProperties}>
            {stops.map(({ product, x, place }, index) => (
              <Tabs.Tab
                key={product.slug}
                value={index}
                aria-label={`${place}: ${shortName(product.name)}`}
                className="group absolute bottom-[19%] flex -translate-x-1/2 cursor-pointer flex-col items-center outline-none"
                style={{ left: `${((x + 1300) / WIDE) * 100}%` }}
              >
                <span className="whitespace-nowrap rounded-lg bg-cream px-3 py-2 text-sm font-semibold leading-tight text-walnut transition-[background-color,color,scale] duration-200 group-hover:scale-105 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-cream group-data-active:bg-terracotta group-data-active:text-white sm:text-base">{place}</span>
                <span className="h-[calc(var(--high)*0.1)] w-1 bg-[#5B3B22]" />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>
      </Tabs.Root>
    </section>
  );
}

function PlaceCard({ product }: { product: Product }) {
  const pack = product.variants.find(({ inStock }) => inStock);
  return (
    <Link href={`/product/${product.slug}`} className="enter group flex items-center gap-4 rounded-xl bg-cream p-2.5 text-walnut lg:flex-col lg:items-stretch lg:p-3">
      <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sand sm:h-28 sm:w-40 lg:h-44 lg:w-full [@media(max-height:46rem)]:lg:h-28">
        <ProductImage src={product.images[0]} alt="" category={product.category} sizes="(max-width: 1023px) 160px, 400px" className="transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105" />
      </span>
      <span className="flex min-w-0 flex-1 items-end justify-between gap-3 lg:px-1 lg:pb-1">
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-terracotta">{product.origin}</span>
          <span className="mt-0.5 block font-heading text-xl leading-tight sm:text-2xl">{product.name}</span>
          <span className="mt-1 block text-sm tabular-nums text-muted-foreground">{pack ? <><span className="font-bold text-walnut">{rupees(pack.price)}</span> · {packSize(pack)}</> : "Sold out"}</span>
        </span>
        <ArrowRight className="mb-1 size-5 shrink-0 text-terracotta transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
