import Link from "next/link";
import { cn } from "@/lib/utils";
import { Container } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import css from "./home.module.css";

const LOOK = {
  evening: { files: "/festivals/evening", ground: "#375228", words: "text-cream", text: "text-cream/90", first: "light", second: "border-cream/50 bg-transparent text-cream hover:border-cream hover:bg-cream/10 hover:text-cream", dark: "#0F1A0C" },
  table: { files: "/hero/table", ground: "#E5D7C3", words: "text-walnut", text: "text-earth-dark", first: "cta", second: "", dark: "#8E7657" },
} as const;

/** The last look before the footer: the same table in the evening. The lanterns are lit while it comes into view. */
export function Evening({ scene }: { scene: keyof typeof LOOK }) {
  const look = LOOK[scene];
  return (
    <section aria-labelledby="evening" className={cn("relative isolate overflow-clip", look.words)} style={{ background: look.ground }}>
      <Container className="relative z-20 pb-2 pt-14 sm:pt-20 lg:flex lg:h-[36vw] lg:max-h-[40rem] lg:min-h-[26rem] lg:items-center lg:py-0">
        <div className="max-w-[34rem] lg:max-w-[25rem] lg:pb-12 xl:max-w-[32rem]">
          <h2 id="evening" className="font-heading text-[2.25rem] leading-[1.08] sm:text-6xl lg:text-[3rem] xl:text-[4.125rem]">A full bowl for the long evenings</h2>
          <p className={cn("mt-4 max-w-md text-lg leading-relaxed", look.text)}>Fill it, put it in the middle and let everyone help themselves.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className={buttonVariants({ variant: look.first, size: "xl" })}>Fill your bowl</Link>
            <Link href="/gifting" className={buttonVariants({ variant: "quiet", size: "xl", className: look.second })}>Send a gift</Link>
          </div>
        </div>
      </Container>
      <div aria-hidden="true" className="relative aspect-[4/3] overflow-clip sm:aspect-[2/1] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full">
        <picture>
          <source media="(min-width: 1024px)" srcSet={`${look.files}-1600.webp 1600w, ${look.files}-2400.webp 2400w`} sizes="min(72vw, 1280px)" type="image/webp" />
          <source srcSet={`${look.files}-phone-800.webp 800w, ${look.files}-phone-1200.webp 1200w`} sizes="100vw" type="image/webp" />
          {/* Two crops of one scene. next/image would load both. */}
          <img src={`${look.files}-phone-800.webp`} alt="" loading="lazy" decoding="async" className="size-full object-cover max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_24%)] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]" />
        </picture>
      </div>
      <div aria-hidden="true" className={cn(css.dusk, "pointer-events-none absolute inset-0 z-10")} style={{ background: look.dark }} />
      {/* The hills lead over to the footer. */}
      <svg aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px z-10 h-7 w-full sm:h-12 lg:h-16">
        <path d="M0 90V58C130 30 230 26 360 52S610 82 760 54 1010 14 1170 34 1360 66 1440 44V90Z" fill="var(--sand)" />
      </svg>
    </section>
  );
}
