"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, Star, ArrowRight, Shield, Truck, Award, Leaf, ChevronDown, MapPin, CheckCircle } from "lucide-react";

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
}

const defaultHero: HeroContent = {
  id: 0,
  key: "main",
  headline: "Premium Dry Fruits From Kashmir",
  subheadline: "Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.",
  ctaText: "Shop Now",
  ctaLink: "/shop",
  secondaryCtaText: "Gift Someone",
  secondaryCtaLink: "/gifting",
  imageUrl: "/hero/desktop.png",
  badgeText: "FSSAI Certified",
  isActive: true,
};

const stats = [
  { value: "50K+", label: "Happy Customers" },
  { value: "4.8★", label: "Avg Rating" },
  { value: "100%", label: "Natural" },
  { value: "3–5", label: "Day Delivery" },
];

const features = [
  { icon: Shield, text: "Lab Tested" },
  { icon: Truck, text: "Free Shipping ₹499+" },
  { icon: Award, text: "Export Quality" },
  { icon: Leaf, text: "No Preservatives" },
];

export function HeroSection() {
  const [hero, setHero] = useState<HeroContent>(defaultHero);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  useEffect(() => {
    async function fetchContent() {
      try {
        const res = await fetch("/api/cms?section=hero");
        const data = await res.json();
        if (data.success) {
          const heroData = data.data.hero?.find((h: HeroContent) => h.key === "main" && h.isActive) || data.data.hero?.[0];
          if (heroData) setHero(heroData);
        }
      } catch { /* use defaults */ }
    }
    fetchContent();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden bg-black" style={{ height: "100svh", minHeight: 600, maxHeight: 900 }}>

      {/* ── Background Images ── */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        {/* Desktop */}
        <Image
          src="/hero/desktop.png"
          alt="Premium Kashmiri dry fruits"
          fill
          priority
          className="hidden md:block object-cover object-center scale-[1.08]"
          sizes="100vw"
        />
        {/* Mobile — object-bottom so landscape shows from bottom up, reducing empty sky */}
        <Image
          src="/hero/mobile.png"
          alt="Premium Kashmiri dry fruits"
          fill
          priority
          className="block md:hidden object-cover object-bottom"
          sizes="100vw"
        />
        {/* Gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent md:via-black/20" />
      </motion.div>

      {/* ── Floating top-right badge (desktop) ── */}
      <motion.div
        className="absolute top-8 right-8 hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-2.5"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        <MapPin className="h-4 w-4 text-terracotta" />
        <span className="text-xs font-medium text-white">Sourced from Jammu & Kashmir</span>
      </motion.div>

      {/* ── Main content ── */}
      <motion.div
        className="absolute inset-0 flex flex-col justify-end md:justify-center"
        style={{ y: textY, opacity }}
      >
        <div className="container mx-auto px-5 sm:px-8 lg:px-12 pb-24 md:pb-0 md:py-0">
          <div className="max-w-2xl">

            {/* Tag line */}
            <motion.div
              className="flex items-center gap-2 mb-3 md:mb-5"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
            >
              <span className="flex items-center gap-1.5 bg-terracotta text-white text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-terracotta/30">
                <Sparkles className="h-3 w-3" /> FSSAI Certified
              </span>
              <span className="flex items-center gap-1 text-white/70 text-xs">
                <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                <span className="font-semibold text-white">4.8</span> · 50,000+ orders
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="text-[2.2rem] sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.0] tracking-tight mb-3 md:mb-5"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              Pure Kashmir<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-terracotta via-amber-400 to-gold">
                Dry Fruits
              </span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              className="text-sm sm:text-base text-white/70 leading-relaxed mb-4 md:mb-7 max-w-md"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              Farm-direct almonds, walnuts & saffron from the valleys of Kashmir. 
              Lab-tested. No middlemen. Honest prices.
            </motion.p>

            {/* Feature pills */}
            <motion.div
              className="flex flex-wrap gap-2 mb-4 md:mb-7"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              {features.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/15 text-white/85 text-[11px] font-medium px-3 py-1.5 rounded-full"
                >
                  <Icon className="h-3 w-3 text-terracotta" />
                  {text}
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div
              className="flex flex-wrap gap-3 mb-5 md:mb-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <Link href={hero.ctaLink || "/shop"}>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Button className="bg-terracotta hover:bg-terracotta/90 text-white h-12 px-8 text-sm font-bold rounded-full shadow-xl shadow-terracotta/30 gap-2">
                    {hero.ctaText || "Shop Now"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
              <Link href={hero.secondaryCtaLink || "/gifting"}>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    variant="outline"
                    className="h-12 px-7 text-sm font-semibold rounded-full border-2 border-white/35 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:border-white/50"
                  >
                    {hero.secondaryCtaText || "Gift Someone"}
                  </Button>
                </motion.div>
              </Link>
            </motion.div>

            {/* Stats row */}
            <motion.div
              className="flex items-center gap-6 sm:gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85, duration: 0.7 }}
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.08 }}
                >
                  <p className="text-lg sm:text-xl font-black text-white leading-none">{stat.value}</p>
                  <p className="text-[10px] text-white/50 mt-0.5 whitespace-nowrap">{stat.label}</p>
                </motion.div>
              ))}
              {/* Divider + social proof */}
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/15">
                <div className="flex -space-x-2">
                  {["RS", "PP", "AK", "SG"].map((init, i) => (
                    <div
                      key={init}
                      className={`h-7 w-7 rounded-full border-2 border-black flex items-center justify-center text-[9px] font-bold text-white ${["bg-terracotta", "bg-amber-600", "bg-emerald-600", "bg-blue-600"][i]}`}
                    >
                      {init}
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-white/60 leading-tight">
                  2,400+<br />this week
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ── Bottom trust bar ── */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-md border-t border-white/10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.5 }}
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-3 overflow-x-auto scrollbar-hide">
            {[
              { emoji: "🚚", text: "Free shipping on ₹499+" },
              { emoji: "🔬", text: "Lab tested every batch" },
              { emoji: "🌿", text: "No preservatives" },
              { emoji: "📦", text: "Delivered in 3–5 days" },
              { emoji: "✅", text: "FSSAI certified" },
            ].map((item, i) => (
              <motion.div
                key={item.text}
                className="flex shrink-0 items-center gap-2 text-white/70 text-xs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3 + i * 0.06 }}
              >
                <span className="text-sm">{item.emoji}</span>
                <span className="font-medium whitespace-nowrap">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        className="absolute bottom-20 right-8 hidden lg:flex flex-col items-center gap-1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        style={{ opacity }}
      >
        <motion.div
          className="w-5 h-8 rounded-full border-2 border-white/30 flex items-start justify-center pt-1.5 cursor-pointer"
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
        >
          <motion.div
            className="w-1 h-1.5 bg-white/60 rounded-full"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
        <span className="text-[9px] text-white/35 uppercase tracking-[0.2em]">Scroll</span>
      </motion.div>

    </section>
  );
}
