"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BestsellerCard } from "@/components/bestseller-card";
import { useProductStore } from "@/lib/store";
import { ArrowRight, Flame, Shield, Truck, Award, Leaf, TrendingUp } from "lucide-react";

export function BestsellersSection() {
  const { products } = useProductStore();
  const bestsellers = products
    .filter(p => p.isBestseller)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);

  const categoryEmoji: Record<string, string> = {
    nuts: "🥜", "dried-fruits": "🍇", seeds: "🌱",
    mixes: "🥣", "nut-butters": "🫙", "gift-boxes": "🎁",
  };
  const categoryGradient: Record<string, string> = {
    nuts:          "from-amber-100 via-orange-50 to-yellow-100",
    "dried-fruits":"from-purple-100 via-pink-50 to-rose-100",
    seeds:         "from-green-100 via-emerald-50 to-teal-100",
    mixes:         "from-orange-100 via-amber-50 to-yellow-100",
    "nut-butters": "from-stone-100 via-neutral-50 to-zinc-100",
    "gift-boxes":  "from-red-100 via-rose-50 to-pink-100",
  };
  const rankColors = [
    "bg-gradient-to-br from-yellow-400 to-amber-500 text-white",
    "bg-gradient-to-br from-slate-300 to-slate-400 text-white",
    "bg-gradient-to-br from-orange-300 to-amber-400 text-white",
    "bg-gradient-to-br from-earth/30 to-earth/50 text-walnut",
  ];

  return (
    <section className="relative py-12 sm:py-16 lg:py-24 overflow-hidden bg-[#FAF8F5]">
      {/* bg glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-terracotta/6 rounded-full blur-[70px]" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gold/8 rounded-full blur-[60px]" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="flex items-end justify-between mb-8 sm:mb-12 gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <div className="max-w-lg">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-400 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md shadow-amber-200/50 uppercase tracking-wide">
                  <Flame className="w-3 h-3" /> Most Popular
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="h-3 w-3 text-sage" /> Updated weekly
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black text-walnut leading-tight tracking-tight">
                Customer Bestsellers
              </h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed hidden sm:block">
                Products our customers keep coming back for —{" "}
                <span className="text-walnut font-medium">rated, reviewed & loved</span> by thousands
              </p>
            </div>
            <Link href="/shop" className="shrink-0 hidden sm:block">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button variant="outline" className="border-2 border-walnut/15 hover:border-terracotta/50 h-10 px-5 text-sm font-semibold text-walnut gap-2 rounded-xl">
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* ── Mobile: horizontal scroll ── */}
        <div className="sm:hidden px-4 overflow-x-auto scrollbar-hide">
          <div className="flex gap-3.5 pb-2" style={{ width: "max-content" }}>
            {bestsellers.map((product, index) => {
              const variant  = product.variants[0];
              const discount = variant.compareAtPrice ? Math.round((1 - variant.price / variant.compareAtPrice) * 100) : 0;
              const pricePer100g = Math.round((variant.price / variant.weight) * 100);
              return (
                <motion.div
                  key={product.id}
                  className="w-[220px] shrink-0"
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.45 }}
                >
                  <BestsellerCard
                    product={product}
                    rank={index + 1}
                    rankColor={rankColors[index] || rankColors[3]}
                    discount={discount}
                    pricePer100g={pricePer100g}
                    emoji={categoryEmoji[product.category] || "🥜"}
                    gradient={categoryGradient[product.category] || categoryGradient.nuts}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Mobile CTA */}
        <div className="sm:hidden px-4 mt-4">
          <Link href="/shop">
            <Button className="w-full bg-walnut hover:bg-walnut/90 text-white h-11 rounded-xl font-bold gap-2">
              View All Products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* ── Desktop: grid ── */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {bestsellers.map((product, index) => {
              const variant  = product.variants[0];
              const discount = variant.compareAtPrice ? Math.round((1 - variant.price / variant.compareAtPrice) * 100) : 0;
              const pricePer100g = Math.round((variant.price / variant.weight) * 100);
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: index * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <BestsellerCard
                    product={product}
                    rank={index + 1}
                    rankColor={rankColors[index] || rankColors[3]}
                    discount={discount}
                    pricePer100g={pricePer100g}
                    emoji={categoryEmoji[product.category] || "🥜"}
                    gradient={categoryGradient[product.category] || categoryGradient.nuts}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Trust strip */}
          <motion.div
            className="mt-10 sm:mt-14 flex flex-wrap items-center justify-center gap-4 sm:gap-8 py-4 sm:py-5 px-5 sm:px-8 rounded-2xl bg-white border border-earth/10 shadow-sm"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.3 }}
          >
            {[
              { icon: Shield, text: "Lab tested every batch" },
              { icon: Truck,  text: "Free shipping on ₹499+" },
              { icon: Award,  text: "FSSAI certified" },
              { icon: Leaf,   text: "No preservatives" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="h-7 w-7 rounded-lg bg-terracotta/8 flex items-center justify-center shrink-0">
                  <Icon className="h-3.5 w-3.5 text-terracotta" />
                </div>
                <span className="font-medium text-walnut/70">{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
