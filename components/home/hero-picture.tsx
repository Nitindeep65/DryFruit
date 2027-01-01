import type { Product } from "@/lib/data";
import { findKind } from "@/lib/same-product";
import { sceneOf } from "@/lib/scenes";
import { cn } from "@/lib/utils";
import { ARCH } from "@/components/site/arch";
import { Depth } from "./depth";
import { HeroSpots } from "./hero-spots";
import css from "./home.module.css";

/**
 * A scene with every bowl to tap. On wide screens it is fixed to the right and its
 * height follows the width, so the bowls never slide under the words. On phones a
 * square picture stands below the words, cut to 4:3 and from 640px to 2:1. The edge
 * towards the words fades into the background colour, which is `ground`. When the page
 * opens, the scene is first seen through a window arch in a wall of that colour. `garland`:
 * on wide screens one hangs above it, so the upper edge fades too.
 */
export function HeroPicture({ scene, alt, products, ground, garland }: { scene: string; alt: string; products: Product[]; ground: string; garland?: boolean }) {
  const { files, spots } = sceneOf(scene)!;
  const known = spots.flatMap((spot) => {
    const product = findKind(products, spot.slug);
    return product ? [{ ...spot, product }] : [];
  });
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden lg:absolute lg:bottom-0 lg:right-0", garland ? "sm:aspect-[8/5] lg:aspect-[2/1] lg:h-[39vw] lg:max-h-[42.5rem]" : "sm:aspect-[2/1] lg:h-full")}>
      <Depth className={cn("drift relative -mt-[15%] aspect-square w-full lg:mt-0 lg:aspect-auto lg:h-full", garland ? "sm:-mt-[20%]" : "sm:-mt-[30%]")}>
        <picture>
          <source media="(min-width: 1024px)" srcSet={`${files}-1600.webp 1600w, ${files}-2400.webp 2400w`} sizes="min(78vw, 1360px)" type="image/webp" />
          <source srcSet={`${files}-phone-800.webp 800w, ${files}-phone-1200.webp 1200w`} sizes="100vw" type="image/webp" />
          {/* Two crops of one scene. next/image would load both. */}
          <img src={`${files}-phone-800.webp`} alt={alt} fetchPriority="high" className={cn(css.settle, "size-full object-cover max-sm:[mask-image:linear-gradient(to_bottom,transparent_15%,black_27%)]", garland ? "sm:max-lg:[mask-image:linear-gradient(to_bottom,transparent_20%,black_31%)] lg:mask-intersect lg:[mask-image:linear-gradient(to_right,transparent,black_22%),linear-gradient(to_bottom,transparent_3%,black_16%)]" : "sm:max-lg:[mask-image:linear-gradient(to_bottom,transparent_30%,black_42%)] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]")} />
        </picture>
        <HeroSpots spots={known} />
      </Depth>
      <svg viewBox="0 0 100 100" className={css.wall} aria-hidden="true">
        <g transform="translate(21 7) scale(58 86)">
          <path d={`M-30-30H31V31H-30Z${ARCH}`} fillRule="evenodd" fill={ground} />
          <path d={ARCH} fill="none" stroke="#D4A574" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
    </div>
  );
}
