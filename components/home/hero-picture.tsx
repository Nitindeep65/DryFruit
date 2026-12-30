import type { Product } from "@/lib/data";
import { SCENES } from "@/lib/scenes";
import { HeroSpots } from "./hero-spots";

/**
 * A scene with every bowl to tap. On wide screens it is fixed to the right and its
 * height follows the width, so the bowls never slide under the words. On phones a
 * square picture stands below the words, cut to 4:3 and from 640px to 2:1. The edge
 * towards the words fades into the background colour.
 */
export function HeroPicture({ scene, alt, products }: { scene: string; alt: string; products: Product[] }) {
  const { files, spots } = SCENES[scene];
  const known = spots.flatMap((spot) => {
    const product = products.find(({ slug }) => slug === spot.slug);
    return product ? [{ ...spot, product }] : [];
  });
  return (
    <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full">
      <div className="drift relative -mt-[15%] aspect-square w-full sm:-mt-[30%] lg:mt-0 lg:aspect-auto lg:h-full">
        <picture>
          <source media="(min-width: 1024px)" srcSet={`${files}-1600.webp 1600w, ${files}-2400.webp 2400w`} sizes="min(78vw, 1360px)" type="image/webp" />
          <source srcSet={`${files}-phone-800.webp 800w, ${files}-phone-1200.webp 1200w`} sizes="100vw" type="image/webp" />
          {/* Two crops of one scene. next/image would load both. */}
          <img src={`${files}-phone-800.webp`} alt={alt} fetchPriority="high" className="size-full object-cover max-sm:[mask-image:linear-gradient(to_bottom,transparent_15%,black_27%)] sm:max-lg:[mask-image:linear-gradient(to_bottom,transparent_30%,black_42%)] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]" />
        </picture>
        <HeroSpots spots={known} />
      </div>
    </div>
  );
}
