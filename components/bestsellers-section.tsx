"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BestsellerCard } from "@/components/bestseller-card";
import { useProductStore } from "@/lib/store";
import { ArrowRight, Flame, Shield, Truck, Award, Leaf, TrendingUp } from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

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
    "bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-amber-200",
    "bg-gradient-to-br from-slate-300 to-slate-400 text-white shadow-slate-200",
    "bg-gradient-to-br from-orange-300 to-amber-400 text-white shadow-orange-200",
    "bg-gradient-to-br from-earth/30 to-earth/50 text-walnut shadow-earth/20",
  ];

  return (
    <section className="relative py-16 sm:py-20 lg:py-28 overflow-hidden bg-[#FAF8F5]">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-terracotta/6 rounded-full blur-[80px]" />
        <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-gold/8 rounded-full blur-[70px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-earth/10 to-transparent" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 sm:mb-14 gap-6"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-lg">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-400 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md shadow-amber-200/50 uppercase tracking-wide">
                <Flame className="w-3 h-3" /> Most Popular
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 text-sage" /> Updated weekly
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-walnut leading-tight mb-3 tracking-tight">
              Customer<br className="sm:hidden" /> Bestsellers
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              The products our customers keep coming back for —{" "}
              <span className="text-walnut font-medium">rated, reviewed, and loved</span> by thousands
            </p>
          </div>

          <Link href="/shop" className="shrink-0 self-start sm:self-auto">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                variant="outline"
                className="border-2 border-walnut/15 hover:border-terracotta/50 hover:bg-terracotta/5 px-5 h-11 text-sm font-semibold text-walnut gap-2 rounded-xl transition-all"
              >
                View All Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </Link>
        </motion.div>

        {/* Cards grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {bestsellers.map((product, index) => {
            const variant = product.variants[0];
            const discount = variant.compareAtPrice
              ? Math.round((1 - variant.price / variant.compareAtPrice) * 100)
              : 0;
            const pricePer100g = Math.round((variant.price / variant.weight) * 100);
            return (
              <motion.div key={product.id} variants={cardVariants}>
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
        </motion.div>

        {/* Trust strip */}
        <motion.div
          className="mt-12 sm:mt-16 flex flex-wrap items-center justify-center gap-4 sm:gap-8 py-5 px-6 rounded-2xl bg-white border border-earth/10 shadow-sm"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {[
            { icon: Shield, text: "Lab tested every batch" },
            { icon: Truck, text: "Free shipping on ₹499+" },
            { icon: Award, text: "FSSAI certified" },
            { icon: Leaf, text: "No preservatives" },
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
    </section>
  );
}
