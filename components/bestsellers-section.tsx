"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BestsellerCard } from "@/components/bestseller-card";
import { useProductStore } from "@/lib/store";
import { ArrowRight, Flame, Shield, Truck, Award, Leaf } from "lucide-react";

export function BestsellersSection() {
  const { products } = useProductStore();
  const bestsellers = products
    .filter((p) => p.isBestseller)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);

  const categoryEmoji: Record<string, string> = {
    nuts: "🥜", "dried-fruits": "🍇", seeds: "🌱",
    mixes: "🥣", "nut-butters": "🫙", "gift-boxes": "🎁",
  };
  const categoryGradient: Record<string, string> = {
    nuts: "from-amber-100 via-orange-50 to-yellow-100",
    "dried-fruits": "from-purple-100 via-pink-50 to-rose-100",
    seeds: "from-green-100 via-emerald-50 to-teal-100",
    mixes: "from-orange-100 via-amber-50 to-yellow-100",
    "nut-butters": "from-stone-100 via-neutral-50 to-zinc-100",
    "gift-boxes": "from-red-100 via-rose-50 to-pink-100",
  };
  const rankColors = [
    "bg-gradient-to-br from-yellow-400 to-amber-500 text-white",
    "bg-gradient-to-br from-slate-300 to-slate-400 text-white",
    "bg-gradient-to-br from-orange-300 to-amber-400 text-white",
    "bg-gradient-to-br from-earth/30 to-earth/50 text-walnut",
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-[#FAF8F5] to-white relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-terracotta/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-400 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                <Flame className="w-3.5 h-3.5" />
                Most Popular
              </span>
              <span className="text-xs text-muted-foreground">Updated weekly</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-2">
              Customer Bestsellers
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg">
              The products our customers keep coming back for — rated, reviewed, and loved by thousands
            </p>
          </div>
          <Link href="/shop" className="shrink-0">
            <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/50 px-5 py-2.5 text-sm font-medium">
              View All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
          {bestsellers.map((product, index) => {
            const variant = product.variants[0];
            const discount = variant.compareAtPrice
              ? Math.round((1 - variant.price / variant.compareAtPrice) * 100)
              : 0;
            const pricePer100g = Math.round((variant.price / variant.weight) * 100);
            return (
              <BestsellerCard
                key={product.id}
                product={product}
                rank={index + 1}
                rankColor={rankColors[index] || rankColors[3]}
                discount={discount}
                pricePer100g={pricePer100g}
                emoji={categoryEmoji[product.category] || "🥜"}
                gradient={categoryGradient[product.category] || categoryGradient.nuts}
              />
            );
          })}
        </div>

        <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 py-5 border-t border-earth/10">
          {[
            { icon: Shield, text: "Lab tested every batch" },
            { icon: Truck, text: "Free shipping on ₹499+" },
            { icon: Award, text: "FSSAI certified" },
            { icon: Leaf, text: "No preservatives" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="h-4 w-4 text-terracotta shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
