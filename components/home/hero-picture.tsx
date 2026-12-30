import type { Product } from "@/lib/data";
import { findKind } from "@/lib/same-product";
import { SCENES } from "@/lib/scenes";
import { ARCH } from "@/components/site/arch";
import { Depth } from "./depth";
import { HeroSpots } from "./hero-spots";
import css from "./home.module.css";

/**
 * A scene with every bowl to tap. On wide screens it is fixed to the right and its
 * height follows the width, so the bowls never slide under the words. On phones a
 * square picture stands below the words, cut to 4:3 and from 640px to 2:1. The edge
 * towards the words fades into the background colour, which is `ground`. When the page
 * opens, the scene is first seen through a window arch in a wall of that colour.
 */
export function HeroPicture({ scene, alt, products, ground }: { scene: string; alt: string; products: Product[]; ground: string }) {
  const { files, spots } = SCENES[scene];
  const known = spots.flatMap((spot) => {
    const product = findKind(products, spot.slug);
    return product ? [{ ...spot, product }] : [];
  });
  return (
    <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full">
      <Depth className="drift relative -mt-[15%] aspect-square w-full sm:-mt-[30%] lg:mt-0 lg:aspect-auto lg:h-full">
        <picture>
          <source media="(min-width: 1024px)" srcSet={`${files}-1600.webp 1600w, ${files}-2400.webp 2400w`} sizes="min(78vw, 1360px)" type="image/webp" />
          <source srcSet={`${files}-phone-800.webp 800w, ${files}-phone-1200.webp 1200w`} sizes="100vw" type="image/webp" />
          {/* Two crops of one scene. next/image would load both. */}
          <img src={`${files}-phone-800.webp`} alt={alt} fetchPriority="high" className={`${css.settle} size-full object-cover max-sm:[mask-image:linear-gradient(to_bottom,transparent_15%,black_27%)] sm:max-lg:[mask-image:linear-gradient(to_bottom,transparent_30%,black_42%)] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]`} />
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
