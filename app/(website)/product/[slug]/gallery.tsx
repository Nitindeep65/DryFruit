"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

/** The large view is wider or higher than the screen, so it opens at the middle of the picture. */
function showMiddle(view: HTMLDivElement | null) {
  view?.scrollTo((view.scrollWidth - view.clientWidth) / 2, (view.scrollHeight - view.clientHeight) / 2);
}

/** Pictures to swipe through, small ones to jump to, and a large view on tap. */
export function Gallery({ images, name, category }: { images: string[]; name: string; category: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [large, setLarge] = useState(false);
  const many = images.length > 1;
  const describe = (index: number) => (many ? `${name}, picture ${index + 1} of ${images.length}` : name);

  const show = (index: number) => {
    setCurrent(index);
    strip.current?.scrollTo({ left: index * strip.current.clientWidth });
  };
  const step = (by: number) => show((current + by + images.length) % images.length);

  if (images.length === 0) {
    return <div className="relative aspect-square overflow-hidden rounded-xl"><ProductImage alt={name} category={category} sizes="50vw" /></div>;
  }

  return (
    <div className="min-w-0">
      <div className="relative">
        <div
          ref={strip}
          onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => setCurrent(Math.round(scrollLeft / clientWidth))}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth rounded-xl"
        >
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={many ? `Zoom image ${index + 1} of ${images.length}` : "Zoom image"}
              onClick={() => { setCurrent(index); setLarge(true); }}
              className="relative aspect-square w-full shrink-0 cursor-zoom-in snap-center snap-always overflow-hidden rounded-xl bg-sand focus-visible:outline-3 focus-visible:-outline-offset-3"
            >
              <ProductImage
                src={src}
                alt={describe(index)}
                category={category}
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 740px"
                preload={index === 0}
              />
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 grid size-10 place-items-center rounded-lg bg-card text-walnut">
          <ZoomIn className="size-5" strokeWidth={1.75} />
        </span>
      </div>

      {many && (
        <ul className="no-scrollbar -mx-1 mt-1 flex gap-2 overflow-x-auto p-1">
          {images.map((src, index) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                aria-label={`Show picture ${index + 1} of ${images.length}`}
                aria-current={index === current ? "true" : undefined}
                onClick={() => show(index)}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-lg bg-sand outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                  index === current ? "ring-2 ring-walnut" : "hover:ring-1 hover:ring-walnut/50"
                )}
              >
                <ProductImage src={src} alt="" category={category} sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={large} onOpenChange={setLarge}>
        <DialogContent
          showCloseButton={false}
          className="inset-0 block h-dvh max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none bg-sand p-0 ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">{describe(current)}</DialogTitle>
          <div key={current} ref={showMiddle} tabIndex={0} aria-label="Large picture, scroll to look around" role="group" className="size-full overflow-auto overscroll-contain focus-visible:outline-none">
            <div className="relative size-[max(100vw,100dvh)]">
              <ProductImage src={images[current]} alt={describe(current)} category={category} sizes="max(100vw, 100vh)" className="object-contain" />
            </div>
          </div>
          <DialogClose
            render={<Button variant="quiet" size="icon-touch" className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] bg-card hover:bg-card" aria-label="Close image overlay" />}
          >
            <X />
          </DialogClose>
          {many && (
            <div className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-3">
              <Button variant="quiet" size="icon-touch" className="bg-card hover:bg-card" aria-label="Previous image" onClick={() => step(-1)}><ChevronLeft /></Button>
              <span className="rounded-lg bg-card px-3 py-1.5 text-sm font-medium tabular-nums text-walnut">{current + 1} / {images.length}</span>
              <Button variant="quiet" size="icon-touch" className="bg-card hover:bg-card" aria-label="Next image" onClick={() => step(1)}><ChevronRight /></Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
