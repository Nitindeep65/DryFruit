"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useProductStore } from "@/lib/store";
import { useCart } from "@/lib/store";
import { Product } from "@/lib/data";
import {
  ArrowRight, Flame, Shield, Truck, Award, Leaf, TrendingUp,
  Star, ShoppingBag, Check, MapPin, Zap, Heart, Sparkles,
  Quote, ChevronLeft, ChevronRight,
} from "lucide-react";
import { AnimatePresence as AP } from "framer-motion";

// ─────────────────────────────────────────────────────────────
// Static review snippets per product slot
// ─────────────────────────────────────────────────────────────
const reviewSnippets = [
  { author: "Priya S.", location: "Mumbai", text: "These almonds are incredible — pure, fresh, and nothing like the ones I've had before!", stars: 5 },
  { author: "Rahul M.", location: "Delhi", text: "Ordered twice already. The quality speaks for itself — direct from Kashmir.", stars: 5 },
  { author: "Ananya K.", location: "Bengaluru", text: "Perfect texture, no bitterness. My whole family loves it!", stars: 5 },
  { author: "Vijay T.", location: "Chennai", text: "Gifted to my parents — they were blown away by the freshness.", stars: 5 },
];

const categoryEmoji: Record<string, string> = {
  nuts: "🥜", "dried-fruits": "🍇", seeds: "🌱",
  mixes: "🥣", "nut-butters": "🫙", "gift-boxes": "🎁",
};

const categoryGradient: Record<string, { from: string; to: string; accent: string }> = {
  nuts:           { from: "from-amber-100",  to: "to-orange-50",  accent: "#f59e0b" },
  "dried-fruits": { from: "from-purple-100", to: "to-violet-50",  accent: "#8b5cf6" },
  seeds:          { from: "from-green-100",  to: "to-emerald-50", accent: "#10b981" },
  mixes:          { from: "from-orange-100", to: "to-amber-50",   accent: "#f97316" },
  "nut-butters":  { from: "from-stone-100",  to: "to-neutral-50", accent: "#78716c" },
  "gift-boxes":   { from: "from-rose-100",   to: "to-pink-50",    accent: "#f43f5e" },
};

const rankBadge = [
  { bg: "from-yellow-400 to-amber-500", shadow: "shadow-amber-300/60",  label: "🥇 #1" },
  { bg: "from-slate-300  to-slate-500",  shadow: "shadow-slate-300/60",   label: "🥈 #2" },
  { bg: "from-orange-300 to-amber-400", shadow: "shadow-orange-300/60", label: "🥉 #3" },
  { bg: "from-earth/40   to-earth/60",  shadow: "shadow-earth/30",      label: "#4" },
];

// ─────────────────────────────────────────────────────────────
// Enhanced Card
// ─────────────────────────────────────────────────────────────
function EnhancedBestsellerCard({
  product, rank, review,
}: { product: Product; rank: number; review: typeof reviewSnippets[0] }) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const variant  = product.variants[0];
  const discount = variant.compareAtPrice
    ? Math.round((1 - variant.price / variant.compareAtPrice) * 100) : 0;
  const pricePer100g = Math.round((variant.price / variant.weight) * 100);
  const cat = categoryGradient[product.category] ?? categoryGradient.nuts;
  const emoji = categoryEmoji[product.category] ?? "🥜";
  const badge = rankBadge[rank - 1] ?? rankBadge[3];

  const highlight =
    product.goals.includes("fitness")      ? `${product.nutritionFacts.protein}g protein / serving`
    : product.goals.includes("heart-health") ? "Rich in Omega-3"
    : product.goals.includes("energy")       ? "Natural energy boost"
    : product.goals.includes("brain-health") ? "Brain-boosting nutrients"
    : `${product.nutritionFacts.calories} kcal / serving`;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    addItem(product, variant, 1);
    setTimeout(() => setIsAdding(false), 1800);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setWishlisted(v => !v);
  };

  return (
    <Link href={`/product/${product.slug}`} className="group block h-full">
      <motion.div
        className="relative flex flex-col h-full rounded-3xl overflow-hidden bg-white border border-earth/8"
        style={{ boxShadow: "0 2px 20px rgba(0,0,0,0.06)" }}
        whileHover={{ y: -6, boxShadow: "0 24px 48px rgba(0,0,0,0.12)" }}
        transition={{ duration: 0.25, ease: [0.34, 1.2, 0.64, 1] }}
      >
        {/* ── Image / visual area ── */}
        <div className={`relative bg-gradient-to-br ${cat.from} ${cat.to} overflow-hidden`} style={{ aspectRatio: "4/3" }}>

          {/* Rank pill */}
          <div className={`absolute top-3 left-3 z-10 flex items-center gap-1 bg-gradient-to-r ${badge.bg} shadow-lg ${badge.shadow} text-white text-[11px] font-black px-2.5 py-1 rounded-full`}>
            {badge.label}
          </div>

          {/* Wishlist */}
          <motion.button
            onClick={handleWishlist}
            className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-white/85 backdrop-blur-sm shadow-sm flex items-center justify-center hover:bg-white transition-colors"
            whileTap={{ scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
          >
            <Heart className={`h-3.5 w-3.5 transition-all duration-200 ${wishlisted ? "fill-red-500 text-red-500 scale-110" : "text-walnut/40"}`} />
          </motion.button>

          {/* Discount badge */}
          {discount > 0 && (
            <div className="absolute top-3 right-12 z-10 bg-terracotta text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm shadow-terracotta/30">
              -{discount}%
            </div>
          )}

          {/* Product Image / Floating emoji fallback */}
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              unoptimized={product.images[0].startsWith("/uploads/")}
              onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: rank * 0.4 }}
            >
              <span className="text-[80px] drop-shadow-lg select-none filter">{emoji}</span>
            </motion.div>
          )}

          {/* Decorative circles */}
          <div className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-white/20 pointer-events-none" />
          <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/15 pointer-events-none" />

          {/* Shimmer sweep on hover */}
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)" }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear", repeatDelay: 1.5 }}
          />

          {/* Quick-add overlay */}
          <div className="absolute inset-x-3 bottom-3 translate-y-[130%] group-hover:translate-y-0 transition-transform duration-300 ease-out z-10">
            <motion.button
              onClick={handleAdd}
              className="w-full flex items-center justify-center gap-2 bg-walnut/92 backdrop-blur-sm text-white text-sm font-bold py-2.5 rounded-2xl shadow-xl hover:bg-walnut transition-colors"
              whileTap={{ scale: 0.97 }}
            >
              <AnimatePresence mode="wait">
                {isAdding
                  ? <motion.span key="done" className="flex items-center gap-1.5" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <Check className="h-4 w-4 text-emerald-400" /> Added!
                    </motion.span>
                  : <motion.span key="add" className="flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ShoppingBag className="h-4 w-4" /> Quick Add · ₹{variant.price}
                    </motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex flex-col flex-1 p-4 sm:p-5 gap-2.5">

          {/* Rating + origin */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-[11px] font-bold text-amber-700">{product.rating}</span>
              <span className="text-[11px] text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
            </div>
            {product.origin?.toLowerCase().includes("kashmir") && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
                🏔 Kashmir
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="font-black text-walnut text-sm sm:text-[15px] leading-tight tracking-tight group-hover:text-terracotta transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Short desc */}
          <p className="text-[12px] text-muted-foreground line-clamp-2 leading-relaxed -mt-0.5">
            {product.shortDescription}
          </p>

          {/* Nutrition highlight */}
          <div className="flex items-center gap-1.5 py-1.5 px-3 bg-terracotta/5 border border-terracotta/10 rounded-xl w-fit">
            <Zap className="h-3 w-3 text-terracotta shrink-0" />
            <span className="text-[11px] font-semibold text-terracotta">{highlight}</span>
          </div>

          {/* Origin + cert */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 text-[11px] text-earth/70 font-medium bg-earth/6 border border-earth/12 px-2 py-0.5 rounded-full">
              <MapPin className="h-2.5 w-2.5 shrink-0" />{product.origin}
            </span>
            {product.certifications.includes("FSSAI") && (
              <span className="text-[11px] text-muted-foreground font-medium">✓ FSSAI</span>
            )}
          </div>

          {/* Mini review toggle */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowReview(v => !v); }}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-walnut/50 hover:text-terracotta transition-colors w-fit"
          >
            <Quote className="h-3 w-3" />
            {showReview ? "Hide review" : "See what customers say"}
          </button>

          <AnimatePresence>
            {showReview && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="bg-amber-50/60 border border-amber-100 rounded-xl px-3 py-2.5">
                  <p className="text-[11px] text-walnut/75 italic leading-relaxed line-clamp-2">"{review.text}"</p>
                  <p className="text-[10px] text-muted-foreground mt-1 font-semibold">— {review.author}, {review.location}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Price + CTA */}
          <div className="border-t border-earth/8 mt-auto pt-3 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-walnut">₹{variant.price}</span>
                {variant.compareAtPrice && (
                  <span className="text-xs text-muted-foreground/60 line-through">₹{variant.compareAtPrice}</span>
                )}
              </div>
              <span className="text-[10px] text-earth/55 font-medium">₹{pricePer100g}/100g</span>
            </div>

            <motion.button
              onClick={handleAdd}
              className={`flex items-center gap-1.5 text-white text-xs font-bold px-4 py-2.5 rounded-2xl transition-all shrink-0 ${
                isAdding
                  ? "bg-emerald-500 shadow-sm shadow-emerald-200"
                  : "bg-terracotta hover:bg-terracotta/90 shadow-md shadow-terracotta/25 hover:shadow-lg hover:shadow-terracotta/35"
              }`}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.05 }}
            >
              <AnimatePresence mode="wait">
                {isAdding
                  ? <motion.span key="done" className="flex items-center gap-1" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <Check className="h-3.5 w-3.5" /> Done
                    </motion.span>
                  : <motion.span key="add" className="flex items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ShoppingBag className="h-3.5 w-3.5" /> Add
                    </motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────
// Social proof ticker
// ─────────────────────────────────────────────────────────────
const liveActivity = [
  "Priya from Mumbai ordered Mamra Almonds",
  "Rahul from Delhi ordered Kashmiri Walnuts",
  "Sneha from Pune ordered Gift Box",
  "Karan from Hyderabad ordered Premium Cashews",
  "Divya from Chennai ordered Saffron",
  "Arun from Bengaluru ordered Medjool Dates",
];

function LiveActivityTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % liveActivity.length), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-2 overflow-hidden h-6">
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      <AnimatePresence mode="wait">
        <motion.p
          key={idx}
          className="text-[11px] text-muted-foreground font-medium whitespace-nowrap"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {liveActivity[idx]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Section
// ─────────────────────────────────────────────────────────────
export function BestsellersSection() {
  const { products } = useProductStore();
  const bestsellers = products
    .filter(p => p.isBestseller)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);

  const [mobileIdx, setMobileIdx] = useState(0);

  const trustItems = [
    { icon: Shield, text: "Lab tested every batch",   sub: "3rd-party certified" },
    { icon: Truck,  text: "Free shipping on ₹499+",   sub: "Pan India delivery" },
    { icon: Award,  text: "FSSAI certified",           sub: "Govt. approved" },
    { icon: Leaf,   text: "No preservatives",          sub: "100% natural" },
  ];

  return (
    <section id="product-grid" className="relative py-14 sm:py-20 lg:py-28 overflow-hidden" style={{ background: "linear-gradient(160deg, #FAF8F5 0%, #F5F0E8 60%, #FAF8F5 100%)" }}>

      {/* ── Background decoration ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Large ambient orbs */}
        <motion.div
          className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-terracotta/5 blur-[100px]"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full bg-gold/6 blur-[80px]"
          animate={{ scale: [1.15, 1, 1.15] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        {/* Subtle dot grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle, #3D2914 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <motion.div
          className="mb-10 sm:mb-14"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              {/* Eyebrow */}
              <div className="flex items-center gap-2.5 mb-4">
                <motion.span
                  className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-400 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-lg shadow-amber-300/40 uppercase tracking-widest"
                  animate={{ boxShadow: ["0 4px 16px rgba(245,158,11,0.3)", "0 6px 24px rgba(245,158,11,0.5)", "0 4px 16px rgba(245,158,11,0.3)"] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <Flame className="w-3 h-3" /> Most Popular
                </motion.span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Updated weekly
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-walnut leading-[1.05] tracking-tight mb-3">
                Customer
                <span className="relative inline-block ml-3">
                  <span className="relative z-10">Bestsellers</span>
                  {/* Underline decoration */}
                  <motion.div
                    className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-terracotta to-amber-400"
                    initial={{ scaleX: 0, originX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5, duration: 0.6, ease: [0.34, 1.2, 0.64, 1] }}
                  />
                </span>
              </h2>

              <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
                Products our customers keep coming back for —{" "}
                <span className="text-walnut font-semibold">rated, reviewed & loved</span> by thousands across India.
              </p>

              {/* Live activity ticker */}
              <div className="mt-4">
                <LiveActivityTicker />
              </div>
            </div>

            {/* Right: aggregate social proof + CTA */}
            <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
              {/* Aggregate rating pill */}
              <div className="flex items-center gap-2.5 bg-white rounded-2xl border border-earth/10 px-4 py-3 shadow-sm">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-black text-walnut leading-none">4.8 / 5.0</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">from 50,000+ orders</p>
                </div>
              </div>
              <Link href="/shop">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button variant="outline" className="border-2 border-walnut/15 hover:border-terracotta/50 hover:bg-terracotta/5 h-11 px-6 text-sm font-bold text-walnut gap-2 rounded-2xl">
                    View All Products <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ── Mobile: swipeable single card ── */}
        <div className="sm:hidden mb-6">
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              {bestsellers[mobileIdx] && (
                <motion.div
                  key={mobileIdx}
                  initial={{ opacity: 0, x: 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -60 }}
                  transition={{ duration: 0.32, ease: [0.34, 1.2, 0.64, 1] }}
                >
                  <EnhancedBestsellerCard
                    product={bestsellers[mobileIdx]}
                    rank={mobileIdx + 1}
                    review={reviewSnippets[mobileIdx]}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile navigation */}
          <div className="flex items-center justify-between mt-4 px-1">
            <button
              onClick={() => setMobileIdx(i => Math.max(0, i - 1))}
              disabled={mobileIdx === 0}
              className="h-10 w-10 rounded-full border border-earth/20 flex items-center justify-center text-walnut/50 disabled:opacity-30 hover:bg-muted transition-all"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              {bestsellers.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setMobileIdx(i)}
                  className={`rounded-full transition-all duration-300 ${i === mobileIdx ? "w-6 h-2 bg-terracotta" : "w-2 h-2 bg-earth/20"}`}
                />
              ))}
            </div>
            <button
              onClick={() => setMobileIdx(i => Math.min(bestsellers.length - 1, i + 1))}
              disabled={mobileIdx === bestsellers.length - 1}
              className="h-10 w-10 rounded-full border border-earth/20 flex items-center justify-center text-walnut/50 disabled:opacity-30 hover:bg-muted transition-all"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Mobile CTA */}
          <Link href="/shop" className="block mt-5">
            <Button className="w-full bg-walnut hover:bg-walnut/90 text-white h-12 rounded-2xl font-bold gap-2 shadow-md shadow-walnut/20">
              View All Products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* ── Desktop grid ── */}
        <motion.div
          className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
          }}
        >
          {bestsellers.map((product, index) => (
            <motion.div
              key={product.id}
              variants={{
                hidden: { opacity: 0, y: 32, scale: 0.96 },
                visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
              }}
            >
              <EnhancedBestsellerCard
                product={product}
                rank={index + 1}
                review={reviewSnippets[index]}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* ── Social proof bar ── */}
        <motion.div
          className="mt-10 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {trustItems.map(({ icon: Icon, text, sub }, i) => (
            <motion.div
              key={text}
              className="flex items-center gap-3 bg-white/80 backdrop-blur-sm border border-earth/10 rounded-2xl px-4 py-3.5 shadow-sm hover:shadow-md hover:border-terracotta/20 hover:-translate-y-0.5 transition-all duration-200"
              whileHover={{ scale: 1.02 }}
            >
              <div className="h-9 w-9 rounded-xl bg-terracotta/8 flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-terracotta" />
              </div>
              <div>
                <p className="text-xs font-bold text-walnut leading-tight">{text}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Bottom review showcase ── */}
        <motion.div
          className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          {reviewSnippets.map((r, i) => (
            <div
              key={i}
              className="bg-white/70 border border-earth/8 rounded-2xl px-4 py-3.5"
            >
              <div className="flex items-center gap-0.5 mb-2">
                {[...Array(r.stars)].map((_, j) => (
                  <Star key={j} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-[12px] text-walnut/75 italic leading-relaxed line-clamp-2">"{r.text}"</p>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="h-5 w-5 rounded-full bg-gradient-to-br from-terracotta to-amber-500 flex items-center justify-center text-[8px] font-black text-white">
                  {r.author[0]}
                </div>
                <p className="text-[11px] text-muted-foreground font-semibold">{r.author} · {r.location}</p>
              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
