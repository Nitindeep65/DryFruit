"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Shield, Truck, Leaf, ArrowRight } from "lucide-react";

interface CtaContent {
  id: number;
  key: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  isActive: boolean;
}

interface Stat {
  id: number;
  key: string;
  value: string;
  label: string;
  suffix: string | null;
}

export function CtaSection() {
  const [content, setContent] = useState<CtaContent | null>(null);
  const [stats, setStats] = useState<Stat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      try {
        const res = await fetch("/api/cms?section=cta");
        const data = await res.json();
        
        if (data.success) {
          const ctaData = data.data.cta?.find((c: CtaContent) => c.key === "main" && c.isActive) 
            || data.data.cta?.[0];
          setContent(ctaData);
          setStats(data.data.stats?.filter((s: Stat) => s.key !== "products") || []);
        }
      } catch (err) {
        console.error("Failed to fetch CTA content:", err);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchContent();
  }, []);

  if (isLoading) {
    return (
      <section className="relative overflow-hidden bg-walnut py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="animate-pulse text-cream/30 text-center">Loading...</div>
        </div>
      </section>
    );
  }

  // Split headline
  const headlineParts = content?.headline ? content.headline.split(/\s+/) : ["Your", "Daily", "Dose", "of", "Kashmir's", "Best"];
  const mainText = headlineParts.slice(0, -2).join(" ") || "Your Daily Dose of";
  const highlightText = headlineParts.slice(-2).join(" ") || "Kashmir's Best";

  return (
    <section className="relative overflow-hidden bg-walnut py-16 sm:py-20 lg:py-24">
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-terracotta/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-sage/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-3xl text-center">
        {/* Eyebrow */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="h-px w-8 bg-terracotta" />
          <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">
            {content?.eyebrow || "Start Today"}
          </span>
          <span className="h-px w-8 bg-terracotta" />
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-6">
          {mainText}
          <span className="block text-terracotta mt-1">{highlightText}</span>
        </h2>

        <p className="text-cream/65 text-base sm:text-lg leading-relaxed mb-10 max-w-lg mx-auto">
          {content?.subheadline || "Premium, lab-tested dry fruits delivered to your door. No middlemen, no markups — just honest nutrition at honest prices."}
        </p>

        {/* Social proof row */}
        <div className="flex flex-wrap justify-center gap-8 mb-10">
          {stats.map((stat) => (
            <div key={stat.id}>
              <p className="text-2xl sm:text-3xl font-black text-terracotta leading-none">{stat.value}{stat.suffix || ""}</p>
              <p className="text-xs sm:text-sm text-cream/50 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <Link href={content?.ctaLink || "/shop"}>
            <Button
              size="lg"
              className="w-full sm:w-auto bg-terracotta hover:bg-terracotta/90 text-white px-8 py-6 text-base font-bold shadow-xl hover:shadow-terracotta/30 hover:shadow-2xl transition-all rounded-2xl"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              {content?.ctaText || "Shop Now"}
            </Button>
          </Link>
          {content?.secondaryCtaText && (
            <Link href={content?.secondaryCtaLink || "/gifting"}>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white px-8 py-6 text-base font-semibold rounded-2xl backdrop-blur-sm"
              >
                {content.secondaryCtaText}
              </Button>
            </Link>
          )}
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
