"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, Star, ArrowRight, Shield, Truck, Award, Leaf, MapPin, CheckCircle, Zap } from "lucide-react";

import type { DBProduct } from "@/lib/product-conversion";

interface HeroContent {
  id: number;
  key: string;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  imageUrl: string | null;
  badgeText: string | null;
  isActive: boolean;
  showcase?: { productSlug: string; emoji: string; badge: string; color: string }[] | null;
}

const defaultHero: HeroContent = {
  id: 0,
  key: "main",
  headline: "Premium Dry Fruits From Kashmir",
  subheadline:
    "Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.",
  ctaText: "Shop Mamra Almonds",
  ctaLink: "/product/kashmiri-almonds",
  secondaryCtaText: "Shop Bestsellers",
  secondaryCtaLink: "#product-grid",
  imageUrl: "/hero/desktop.png",
  badgeText: "FSSAI Certified",
  isActive: true,
};

const stats = [
  { value: "50K+", label: "Customers", icon: "👥" },
  { value: "4.8★", label: "Rating", icon: "⭐" },
  { value: "100%", label: "Natural", icon: "🌿" },
  { value: "3–5d", label: "Delivery", icon: "🚚" },
];

const features = [
  { icon: Shield, text: "Lab Tested" },
  { icon: Truck, text: "Free Shipping ₹499+" },
  { icon: Award, text: "Export Quality" },
  { icon: Leaf, text: "No Preservatives" },
];

const tickerItems = [
  { emoji: "🚚", text: "Free shipping on ₹499+" },
  { emoji: "🔬", text: "Lab tested every batch" },
  { emoji: "🌿", text: "No preservatives ever" },
  { emoji: "📦", text: "Delivered in 3–5 days" },
  { emoji: "✅", text: "FSSAI certified" },
  { emoji: "🏔️", text: "Direct from Kashmir" },
  { emoji: "🎁", text: "Premium gift boxes available" },
  { emoji: "💯", text: "100% authentic products" },
];

const rotatingWords = ["Almonds", "Walnuts", "Saffron", "Dates", "Honey"];

const defaultShowcase = [
  { slug: "kashmiri-almonds", emoji: "🥜", name: "Mamra Almonds", weight: "250g", price: "₹899", badge: "Bestseller", color: "from-amber-400/20 to-orange-300/10" },
  { slug: "kashmiri-walnuts", emoji: "🌰", name: "Kashmiri Walnuts", weight: "500g", price: "₹1,299", badge: "Premium", color: "from-stone-400/20 to-amber-300/10" },
  { slug: "kashmiri-saffron", emoji: "🌸", name: "Kashmiri Saffron", weight: "1g", price: "₹499", badge: "Pure", color: "from-purple-400/20 to-pink-300/10" },
];

export function HeroSection() {
  const [hero, setHero] = useState<HeroContent>(defaultHero);
  const [wordIndex, setWordIndex] = useState(0);
  const [showcaseProducts, setShowcaseProducts] = useState(defaultShowcase);
  const [activeProduct, setActiveProduct] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>, link: string | null) => {
    if (link && link.startsWith("#")) {
      e.preventDefault();
      const el = document.getElementById(link.substring(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  useEffect(() => {
    async function fetchContent() {
      try {
        const [cmsRes, productsRes] = await Promise.all([
          fetch("/api/cms?section=hero"),
          fetch("/api/products")
        ]);
        const cmsData = await cmsRes.json();
        const productsData = await productsRes.json();

        if (cmsData.success) {
          const heroes: HeroContent[] = cmsData.data.hero ?? [];
          const heroData = heroes.find((h) => h.key === "main" && h.isActive) || heroes[0];
          if (heroData) {
            setHero(heroData);

            if (heroData.showcase && Array.isArray(heroData.showcase) && heroData.showcase.length > 0) {
              const dbProducts: DBProduct[] = productsData.success ? (productsData.products || []) : [];
              const resolved = heroData.showcase.map((item) => {
                const dbProduct = dbProducts.find((p) => p.slug === item.productSlug);
                if (dbProduct) {
                  const variant = dbProduct.variants?.[0];
                  const weightStr = variant ? `${variant.weight}${variant.weightUnit || 'g'}` : "250g";
                  const priceStr = variant ? `₹${Math.round(variant.price / 100)}` : "₹0";

                  return {
                    slug: dbProduct.slug,
                    emoji: item.emoji || "📦",
                    name: dbProduct.name,
                    weight: weightStr,
                    price: priceStr,
                    badge: item.badge || "Premium",
                    color: item.color || "from-amber-400/20 to-orange-300/10"
                  };
                }
                return defaultShowcase.find((ds) => ds.slug === item.productSlug) || null;
              }).filter((card) => card !== null);

              if (resolved.length > 0) {
                setShowcaseProducts(resolved);
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading hero content:", err);
      }
    }
    fetchContent();
  }, []);

  // Rotate words
  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((i) => (i + 1) % rotatingWords.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  // Rotate product showcase
  useEffect(() => {
    if (showcaseProducts.length === 0) return;
    const interval = setInterval(() => {
      setActiveProduct((i) => (i + 1) % showcaseProducts.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [showcaseProducts.length]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-black"
      style={{ height: "100svh", minHeight: 640, maxHeight: 960 }}
    >
      {/* ── Background image with parallax ── */}
      <motion.div className="absolute inset-0" style={{ y: bgY, scale }}>
        <Image
          src="/hero/desktop.png"
          alt="Premium Kashmiri dry fruits"
          fill
          priority
          className="hidden md:block object-cover object-center"
          sizes="100vw"
        />
        <Image
          src="/hero/mobile.png"
          alt="Premium Kashmiri dry fruits"
          fill
          priority
          className="block md:hidden object-cover object-bottom"
          sizes="100vw"
        />
        {/* Multi-layer gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/98 via-black/60 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-black/10" />
        {/* Subtle vignette */}
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)"
        }} />
      </motion.div>

      {/* ── Grain/noise texture overlay ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04] z-[1]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
      />

      {/* ── Ambient glow orbs ── */}
      <div className="absolute inset-0 pointer-events-none z-[1]">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-terracotta/10 blur-[120px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-amber-600/8 blur-[100px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      {/* ── Floating top-right badge (desktop) ── */}
      <motion.div
        className="absolute top-6 right-6 hidden lg:flex items-center gap-2.5 bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl px-4 py-2.5 z-20"
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 1.4, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <MapPin className="h-3.5 w-3.5 text-terracotta" />
        <span className="text-xs font-medium text-white/90">Sourced from Jammu &amp; Kashmir</span>
      </motion.div>

      {/* ── Main content ── */}
      <motion.div
        className="absolute inset-0 flex flex-col justify-end md:justify-center z-10"
        style={{ y: textY, opacity }}
      >
        <div className="container mx-auto px-5 sm:px-8 lg:px-12 pb-28 md:pb-0 md:py-0">
          <div className="grid md:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-16 items-center">

            {/* ── LEFT COLUMN ── */}
            <div className="max-w-2xl">

              {/* Certification badges row */}
              <motion.div
                className="flex items-center gap-2.5 mb-4 md:mb-6 flex-wrap"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
              >
                <span className="flex items-center gap-1.5 bg-terracotta text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-terracotta/40">
                  <Sparkles className="h-3 w-3" /> FSSAI Certified
                </span>
                <span className="flex items-center gap-1.5 bg-white/12 backdrop-blur-md border border-white/20 text-white/90 text-[11px] font-medium px-3 py-1.5 rounded-full">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  4.8 · 50,000+ happy customers
                </span>
                <motion.span
                  className="hidden sm:flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-[10px] font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <CheckCircle className="h-3 w-3" /> GI Tagged
                </motion.span>
              </motion.div>

              {/* Headline with rotating word */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <h1 className="text-[2.4rem] sm:text-5xl md:text-[3.2rem] lg:text-6xl xl:text-7xl font-black text-white leading-[1.02] tracking-tight mb-2">
                  Pure Kashmir
                </h1>
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-[3.5rem] sm:h-[4rem] md:h-[3.8rem] lg:h-[4.5rem] xl:h-[5rem] overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={wordIndex}
                        className="block text-[2.4rem] sm:text-5xl md:text-[3.2rem] lg:text-6xl xl:text-7xl font-black text-transparent bg-clip-text leading-[1.02] tracking-tight"
                        style={{ backgroundImage: "linear-gradient(135deg, #C17F59 0%, #f59e0b 50%, #D4A574 100%)" }}
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-100%", opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                      >
                        {rotatingWords[wordIndex]}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <motion.div
                    className="hidden sm:block h-1 w-16 lg:w-24 rounded-full bg-gradient-to-r from-terracotta to-amber-400"
                    initial={{ scaleX: 0, originX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.9, duration: 0.6 }}
                  />
                </div>
                <h1 className="text-[2.4rem] sm:text-5xl md:text-[3.2rem] lg:text-6xl xl:text-7xl font-black text-white/25 leading-[1.02] tracking-tight">
                  &amp; More
                </h1>
              </motion.div>

              {/* Sub-headline */}
              <motion.p
                className="text-sm sm:text-base text-white/65 leading-relaxed mt-4 mb-5 md:mb-7 max-w-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.6 }}
              >
                Farm-direct from the valleys of Kashmir.{" "}
                <span className="text-white/85 font-medium">Lab-tested. No middlemen. Honest prices.</span>
              </motion.p>

              {/* Feature pills */}
              <motion.div
                className="flex flex-wrap gap-2 mb-5 md:mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6 }}
              >
                {features.map(({ icon: Icon, text }, i) => (
                  <motion.div
                    key={text}
                    className="flex items-center gap-1.5 bg-white/8 backdrop-blur-sm border border-white/12 text-white/80 text-[11px] font-medium px-3 py-1.5 rounded-full hover:bg-white/15 hover:border-white/25 transition-all cursor-default"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.06 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Icon className="h-3 w-3 text-terracotta" />
                    {text}
                  </motion.div>
                ))}
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                className="flex flex-wrap gap-3 mb-6 md:mb-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.6 }}
              >
                <Link href={hero.ctaLink || "/shop"} onClick={(e) => handleCtaClick(e, hero.ctaLink)}>
                  <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                    <Button className="relative overflow-hidden bg-terracotta hover:bg-terracotta/90 text-white h-12 px-7 text-sm font-bold rounded-full shadow-xl shadow-terracotta/35 gap-2 group">
                      <motion.div
                        className="absolute inset-0 bg-white/20"
                        initial={{ x: "-100%", skewX: -15 }}
                        whileHover={{ x: "200%" }}
                        transition={{ duration: 0.5 }}
                      />
                      <Zap className="h-4 w-4" />
                      {hero.ctaText || "Shop Now"}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </motion.div>
                </Link>
                <Link href={hero.secondaryCtaLink || "/gifting"} onClick={(e) => handleCtaClick(e, hero.secondaryCtaLink)}>
                  <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      variant="outline"
                      className="h-12 px-6 text-sm font-semibold rounded-full border-2 border-white/30 bg-white/8 backdrop-blur-sm text-white hover:bg-white/18 hover:border-white/45 gap-2"
                    >
                      <Sparkles className="h-4 w-4 text-amber-400" />
                      {hero.secondaryCtaText || "Gift Someone"}
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>

              {/* Stats row */}
              <motion.div
                className="flex items-center gap-5 sm:gap-7"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.85, duration: 0.7 }}
              >
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    className="text-center group cursor-default"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + i * 0.08 }}
                    whileHover={{ y: -2 }}
                  >
                    <p className="text-base sm:text-lg font-black text-white leading-none">{stat.value}</p>
                    <p className="text-[10px] text-white/45 mt-0.5 whitespace-nowrap">{stat.label}</p>
                  </motion.div>
                ))}

                {/* Divider + social proof */}
                <div className="hidden sm:flex items-center gap-2.5 pl-2 sm:pl-4 border-l border-white/12">
                  <div className="flex -space-x-2.5">
                    {["RS", "PP", "AK", "SG"].map((init, i) => (
                      <motion.div
                        key={init}
                        className={`h-7 w-7 rounded-full border-2 border-black/50 flex items-center justify-center text-[9px] font-bold text-white shadow-lg ${["bg-terracotta", "bg-amber-600", "bg-emerald-700", "bg-blue-700"][i]}`}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.2 + i * 0.07, type: "spring" }}
                      >
                        {init}
                      </motion.div>
                    ))}
                  </div>
                  <div>
                    <p className="text-[11px] text-white/55 leading-tight">
                      <span className="text-white font-semibold">2,400+</span><br />this week
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* ── RIGHT COLUMN — Product Showcase (desktop only) ── */}
            <motion.div
              className="hidden md:flex flex-col gap-3 items-end"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* Featured product card */}
              <div className="w-full max-w-xs lg:max-w-sm">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProduct}
                    className={`relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-br ${showcaseProducts[activeProduct]?.color || "from-amber-400/20 to-orange-300/10"} backdrop-blur-xl p-6 shadow-2xl`}
                    style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(24px)" }}
                    initial={{ opacity: 0, scale: 0.92, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                  >
                    {/* Badge */}
                    <span className="inline-flex items-center gap-1 bg-terracotta text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-4">
                      <Sparkles className="h-2.5 w-2.5" /> {showcaseProducts[activeProduct]?.badge || "Bestseller"}
                    </span>

                    {/* Emoji */}
                    <motion.div
                      className="text-6xl lg:text-7xl mb-4 block"
                      animate={{ y: [0, -6, 0], rotate: [0, 2, -2, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      {showcaseProducts[activeProduct]?.emoji || "🥜"}
                    </motion.div>

                    <h3 className="text-white font-bold text-lg lg:text-xl mb-1">
                      {showcaseProducts[activeProduct]?.name}
                    </h3>
                    <p className="text-white/50 text-sm mb-4">{showcaseProducts[activeProduct]?.weight}</p>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-terracotta">{showcaseProducts[activeProduct]?.price}</span>
                      <Link href={`/product/${showcaseProducts[activeProduct]?.slug || ''}`}>
                        <motion.button
                          className="flex items-center gap-1.5 bg-white text-walnut text-xs font-bold px-4 py-2 rounded-full hover:bg-cream transition-colors"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          Add to Cart <ArrowRight className="h-3 w-3" />
                        </motion.button>
                      </Link>
                    </div>

                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.07) 50%, transparent 60%)"
                      }}
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Product dots */}
                <div className="flex justify-center gap-2 mt-3">
                  {showcaseProducts.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveProduct(i)}
                      className={`rounded-full transition-all duration-300 ${i === activeProduct ? "w-6 h-1.5 bg-terracotta" : "w-1.5 h-1.5 bg-white/25 hover:bg-white/40"}`}
                    />
                  ))}
                </div>
              </div>

              {/* Mini stat cards row */}
              <div className="flex gap-2.5 w-full max-w-xs lg:max-w-sm mt-1">
                {[
                  { icon: "🏔️", label: "Kashmir Origin", value: "GI Tagged" },
                  { icon: "🔬", label: "Lab Tested", value: "Every Batch" },
                ].map((card, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 rounded-2xl border border-white/12 px-3.5 py-3"
                    style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(12px)" }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 + i * 0.1 }}
                    whileHover={{ scale: 1.03, borderColor: "rgba(193,127,89,0.4)" }}
                  >
                    <span className="text-xl block mb-1">{card.icon}</span>
                    <p className="text-white font-semibold text-xs leading-none">{card.value}</p>
                    <p className="text-white/40 text-[10px] mt-0.5">{card.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

          </div>
        </div>
      </motion.div>

      {/* ── Bottom ticker / trust bar ── */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-20 overflow-hidden"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(16px)", borderTop: "1px solid rgba(255,255,255,0.08)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.5 }}
      >
        {/* Scrolling ticker */}
        <div className="flex items-center py-2.5 overflow-hidden">
          <motion.div
            className="flex shrink-0 gap-10 pr-10"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          >
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <div key={i} className="flex shrink-0 items-center gap-2 text-white/65 text-xs">
                <span className="text-sm">{item.emoji}</span>
                <span className="font-medium whitespace-nowrap">{item.text}</span>
                <span className="text-white/20 ml-4">·</span>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        className="absolute bottom-16 right-7 hidden lg:flex flex-col items-center gap-1.5 z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2 }}
        style={{ opacity }}
      >
        <motion.button
          className="w-6 h-10 rounded-full border-2 border-white/25 flex items-start justify-center pt-2 cursor-pointer hover:border-white/50 transition-colors"
          onClick={() => document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth" })}
          whileHover={{ scale: 1.1 }}
        >
          <motion.div
            className="w-1.5 h-2 bg-white/50 rounded-full"
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.button>
        <span className="text-[9px] text-white/30 uppercase tracking-[0.2em] mt-0.5">Scroll</span>
      </motion.div>

    </section>
  );
}
