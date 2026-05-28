"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, Star, Play, ArrowRight, Shield, Truck, Award, Leaf, ChevronDown } from "lucide-react";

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

interface Stat {
  id: number;
  key: string;
  value: string;
  label: string;
  suffix: string | null;
}

const defaultHero: HeroContent = {
  id: 0,
  key: "main",
  headline: "Premium Dry Fruits From Kashmir",
  subheadline: "Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.",
  ctaText: "Shop Now",
  ctaLink: "/shop",
  secondaryCtaText: "Our Story",
  secondaryCtaLink: "/why-us",
  imageUrl: "/hero/hero.jpg",
  badgeText: "FSSAI Certified",
  isActive: true,
};

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  },
};

const floatingCardVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: 0.8 + i * 0.15,
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
};

const trustBadgeHover = {
  rest: { scale: 1 },
  hover: { scale: 1.05, transition: { duration: 0.2 } },
};

export function HeroSection() {
  const [hero, setHero] = useState<HeroContent>(defaultHero);
  const [stats, setStats] = useState<Stat[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring animation for mouse follow
  const springConfig = { damping: 25, stiffness: 150 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  // Parallax scroll effect
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.5], ["0%", "10%"]);

  useEffect(() => {
    async function fetchContent() {
      try {
        const res = await fetch("/api/cms?section=hero");
        const data = await res.json();
        
        if (data.success) {
          const heroData = data.data.hero?.find((h: HeroContent) => h.key === "main" && h.isActive) 
            || data.data.hero?.[0];
          if (heroData) setHero(heroData);
          if (data.data.stats) setStats(data.data.stats);
        }
      } catch (err) {
        console.error("Failed to fetch hero content:", err);
      }
    }
    
    fetchContent();
  }, []);

  // Mouse move handler for parallax effect
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect) {
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      mouseX.set((e.clientX - centerX) / 50);
      mouseY.set((e.clientY - centerY) / 50);
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="relative min-h-[95vh] bg-walnut overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-terracotta/30 rounded-full"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.5, 0.2],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 5 + i,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Background Image - full width with parallax */}
      <motion.div className="absolute inset-0" style={{ y: backgroundY }}>
        <Image
          src="/hero/hero.jpg"
          alt="Kashmir Valley"
          fill
          className="object-cover object-center scale-110"
          priority
          sizes="100vw"
        />
        {/* Enhanced gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-terracotta/10 via-transparent to-gold/5" />
      </motion.div>

      {/* Ambient Light Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-terracotta/20 rounded-full blur-[100px]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-gold/15 rounded-full blur-[80px]"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
      </div>

      {/* Content */}
      <motion.div 
        className="relative z-10 min-h-[95vh] flex flex-col"
        style={{ opacity: contentOpacity, y: contentY }}
      >
        {/* Main Content */}
        <div className="flex-1 flex items-center">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              
              {/* Left Content */}
              <motion.div 
                className="space-y-7"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {/* Top Badges */}
                <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-2.5">
                  <motion.span 
                    className="flex items-center gap-1.5 bg-terracotta text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md cursor-pointer"
                    whileHover={{ scale: 1.05, boxShadow: "0 8px 30px rgba(180, 83, 9, 0.4)" }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Sparkles className="h-3.5 w-3.5" /> 
                    FSSAI Certified
                  </motion.span>
                  
                  <motion.span 
                    className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-medium px-3.5 py-1.5 rounded-full border border-white/25"
                    whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.2)" }}
                  >
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" /> 
                    4.8 · 50,000+ happy customers
                  </motion.span>
                </motion.div>

                {/* Headline with text reveal */}
                <motion.div variants={itemVariants}>
                  <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-bold text-white leading-[1.08] tracking-tight">
                    <motion.span
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                      className="block"
                    >
                      Premium Dry Fruits
                    </motion.span>
                    <motion.span 
                      className="block text-terracotta"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4, duration: 0.6 }}
                    >
                      From Kashmir
                    </motion.span>
                  </h1>
                </motion.div>

                {/* Subheadline */}
                <motion.p 
                  variants={itemVariants}
                  className="text-sm sm:text-[15px] text-white/75 max-w-md leading-relaxed"
                >
                  {hero.subheadline || "Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen."}
                </motion.p>

                {/* CTAs */}
                <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3.5">
                  <Link href={hero?.ctaLink || "/shop"}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button 
                        className="bg-terracotta hover:bg-terracotta/90 text-white px-6 py-3 text-sm font-semibold rounded-full shadow-lg h-auto relative overflow-hidden group"
                      >
                        <span className="relative z-10 flex items-center">
                          {hero?.ctaText || "Shop Now"}
                          <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-terracotta to-amber-600"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: 0 }}
                          transition={{ duration: 0.3 }}
                        />
                      </Button>
                    </motion.div>
                  </Link>
                  <Link href={hero?.secondaryCtaLink || "/why-us"}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button 
                        variant="outline" 
                        className="border-white/40 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:border-white/60 px-6 py-3 text-sm font-semibold rounded-full gap-2 h-auto transition-all"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                        </motion.div>
                        {hero?.secondaryCtaText || "Our Story"}
                      </Button>
                    </motion.div>
                  </Link>
                </motion.div>

                {/* Trust Badges Row */}
                <motion.div 
                  variants={itemVariants}
                  className="flex flex-wrap items-center gap-4 pt-1"
                >
                  {[
                    { icon: Shield, label: "Lab Tested", desc: "100% certified" },
                    { icon: Truck, label: "Free Shipping", desc: "On orders ₹499+" },
                    { icon: Award, label: "Export Quality", desc: "Premium grade" },
                    { icon: Leaf, label: "100% Natural", desc: "No preservatives" },
                  ].map(({ icon: Icon, label, desc }, i) => (
                    <motion.div 
                      key={label} 
                      className="flex items-center gap-2 cursor-pointer"
                      initial="rest"
                      whileHover="hover"
                      variants={trustBadgeHover}
                      custom={i}
                    >
                      <motion.div 
                        className="h-7 w-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center"
                        whileHover={{ backgroundColor: "rgba(255,255,255,0.2)", borderColor: "rgba(255,255,255,0.4)" }}
                      >
                        <Icon className="h-3.5 w-3.5 text-white/80" />
                      </motion.div>
                      <div>
                        <p className="text-[11px] font-semibold text-white leading-none">{label}</p>
                        <p className="text-[9px] text-white/50 mt-0.5">{desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Social Proof */}
                <motion.div 
                  variants={itemVariants}
                  className="flex items-center gap-3 pt-1"
                >
                  <div className="flex -space-x-2">
                    {["RS","PP","AK","SG","VK"].map((init, i) => (
                      <motion.div 
                        key={init} 
                        className={`h-8 w-8 rounded-full border-2 border-white/80 flex items-center justify-center shadow-sm ${
                          ["bg-terracotta", "bg-amber-600", "bg-emerald-600", "bg-blue-600", "bg-purple-600"][i]
                        }`}
                        initial={{ opacity: 0, scale: 0, x: -10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ delay: 0.8 + i * 0.1, duration: 0.4 }}
                        whileHover={{ scale: 1.2, zIndex: 10 }}
                      >
                        <span className="text-[9px] font-bold text-white">{init}</span>
                      </motion.div>
                    ))}
                  </div>
                  <motion.p 
                    className="text-sm text-white/70"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                  >
                    <span className="text-white font-semibold">2,400+</span> orders placed this week
                  </motion.p>
                </motion.div>
              </motion.div>

              {/* Right Side - Enhanced Logo Circle with Floating Cards */}
              <motion.div 
                className="hidden lg:flex items-center justify-center relative"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <motion.div 
                  className="relative w-[340px] h-[340px] xl:w-[400px] xl:h-[400px]"
                  style={{ x: smoothMouseX, y: smoothMouseY }}
                >
                  {/* Animated Outer ring */}
                  <motion.div 
                    className="absolute inset-0 rounded-full border-2 border-dashed border-white/20"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                  />
                  
                  {/* Second counter-rotating ring */}
                  <motion.div 
                    className="absolute inset-2 rounded-full border border-white/10"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  />
                  
                  {/* Inner frosted circle with glow */}
                  <motion.div 
                    className="absolute inset-3 rounded-full bg-white/10 backdrop-blur-[2px] border border-white/20"
                    animate={{
                      boxShadow: [
                        "0 0 30px rgba(255,255,255,0.05)",
                        "0 0 60px rgba(255,255,255,0.1)",
                        "0 0 30px rgba(255,255,255,0.05)",
                      ],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  
                  {/* Logo container with hover effects */}
                  <motion.div 
                    className="absolute inset-10 rounded-full bg-white/95 border border-white/50 flex items-center justify-center overflow-hidden shadow-2xl cursor-pointer"
                    whileHover={{ scale: 1.05, boxShadow: "0 25px 50px rgba(0,0,0,0.3)" }}
                    transition={{ duration: 0.3 }}
                  >
                    <Image
                      src="/logo.png"
                      alt="ValleyNuts"
                      width={200}
                      height={200}
                      className="object-contain"
                    />
                  </motion.div>
                  
                  {/* Floating Cards with enhanced animations */}
                  {/* Medjool Dates - top left area */}
                  <motion.div 
                    className="absolute -top-2 left-1/4 bg-white rounded-full px-3 py-1.5 shadow-xl flex items-center gap-1.5 cursor-pointer"
                    variants={floatingCardVariants}
                    initial="hidden"
                    animate="visible"
                    custom={0}
                    whileHover={{ scale: 1.1, y: -5 }}
                  >
                    <motion.span 
                      className="text-sm"
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                    >
                      🍇
                    </motion.span>
                    <span className="text-[11px] font-semibold text-walnut">Medjool Dates</span>
                  </motion.div>
                  
                  {/* 4.8 Rating - top right */}
                  <motion.div 
                    className="absolute top-4 -right-6 bg-white rounded-2xl px-4 py-2.5 shadow-xl cursor-pointer"
                    variants={floatingCardVariants}
                    initial="hidden"
                    animate="visible"
                    custom={1}
                    whileHover={{ scale: 1.1, y: -5 }}
                  >
                    <div className="flex items-center gap-1">
                      <span className="text-xl font-bold text-walnut">4.8</span>
                      <motion.div
                        animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
                      </motion.div>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Avg. Rating</p>
                  </motion.div>
                  
                  {/* Lab Tested - right middle */}
                  <motion.div 
                    className="absolute top-1/2 -right-8 -translate-y-1/2 bg-white rounded-2xl px-4 py-2.5 shadow-xl cursor-pointer"
                    variants={floatingCardVariants}
                    initial="hidden"
                    animate="visible"
                    custom={2}
                    whileHover={{ scale: 1.1, x: 5 }}
                  >
                    <div className="flex items-center gap-1.5">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Shield className="h-4 w-4 text-emerald-500" />
                      </motion.div>
                      <p className="text-sm font-bold text-walnut">Lab Tested</p>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Every batch</p>
                  </motion.div>
                  
                  {/* 50K+ Happy Customers - bottom center-right */}
                  <motion.div 
                    className="absolute -bottom-4 left-1/3 bg-white rounded-2xl px-4 py-2.5 shadow-xl cursor-pointer"
                    variants={floatingCardVariants}
                    initial="hidden"
                    animate="visible"
                    custom={3}
                    whileHover={{ scale: 1.1, y: 5 }}
                  >
                    <motion.p 
                      className="text-xl font-bold text-terracotta"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.5 }}
                    >
                      50K+
                    </motion.p>
                    <p className="text-[10px] text-muted-foreground">Happy Customers</p>
                  </motion.div>
                  
                  {/* Gift Boxes - bottom right */}
                  <motion.div 
                    className="absolute -bottom-2 right-4 bg-white rounded-full px-3 py-1.5 shadow-xl flex items-center gap-1.5 cursor-pointer"
                    variants={floatingCardVariants}
                    initial="hidden"
                    animate="visible"
                    custom={4}
                    whileHover={{ scale: 1.1, y: 5 }}
                  >
                    <motion.span 
                      className="text-sm"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      🎁
                    </motion.span>
                    <span className="text-[11px] font-semibold text-walnut">Gift Boxes</span>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Bar - with enhanced animations */}
        <motion.div 
          className="border-t border-white/10 bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center justify-between gap-6 overflow-x-auto scrollbar-hide">
              {[
                { emoji: "🚚", text: "Free shipping on ₹499+" },
                { emoji: "🔬", text: "Lab tested every batch" },
                { emoji: "🌿", text: "No preservatives" },
                { emoji: "📦", text: "Delivered in 3–5 days" },
              ].map(({ emoji, text }, i) => (
                <motion.div 
                  key={text} 
                  className="flex items-center gap-2 text-white/80 text-sm whitespace-nowrap cursor-pointer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.4 + i * 0.1, duration: 0.4 }}
                  whileHover={{ scale: 1.05, color: "rgba(255,255,255,1)" }}
                >
                  <motion.span 
                    className="text-base"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  >
                    {emoji}
                  </motion.span>
                  <span>{text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-24 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
        >
          <span className="text-[10px] text-white/50 uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-5 w-5 text-white/50" />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
