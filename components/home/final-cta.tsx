import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Shield, Truck, Leaf, ShoppingBag } from "lucide-react";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-walnut py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-terracotta/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-sage/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-3xl text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="h-px w-8 bg-terracotta" />
          <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Start Today</span>
          <span className="h-px w-8 bg-terracotta" />
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-6">
          Your Daily Dose of
          <span className="block text-terracotta mt-1">Kashmir&apos;s Best</span>
        </h2>

        <p className="text-cream/65 text-base sm:text-lg leading-relaxed mb-10 max-w-lg mx-auto">
          Premium, lab-tested dry fruits delivered to your door. No middlemen, no markups — just honest nutrition at honest prices.
        </p>

        {/* Social proof row */}
        <div className="flex flex-wrap justify-center gap-8 mb-10">
          {[
            { value: "50K+", label: "Happy customers" },
            { value: "4.8★", label: "Average rating" },
            { value: "100%", label: "Natural & certified" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl sm:text-3xl font-black text-terracotta leading-none">{stat.value}</p>
              <p className="text-xs sm:text-sm text-cream/50 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <Link href="/shop">
            <Button
              size="lg"
              className="w-full sm:w-auto bg-terracotta hover:bg-terracotta/90 text-white px-8 py-6 text-base font-bold shadow-xl hover:shadow-terracotta/30 hover:shadow-2xl transition-all rounded-2xl"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              Shop Now
            </Button>
          </Link>
          <Link href="/gifting">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white px-8 py-6 text-base font-semibold rounded-2xl backdrop-blur-sm"
            >
              🎁 Gift Someone
            </Button>
          </Link>
        </div>

        {/* Micro trust */}
        <div className="flex flex-wrap justify-center gap-5 mt-8">
          {[
            { icon: Shield, text: "FSSAI certified" },
            { icon: Truck, text: "Free shipping ₹499+" },
            { icon: Leaf, text: "No preservatives" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 text-cream/45 text-xs">
              <Icon className="h-3.5 w-3.5 text-terracotta/60" />
              {text}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
