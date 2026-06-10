"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeroSection } from "@/components/hero-section";
import dynamic from "next/dynamic";

const BestsellersSection = dynamic(() => import("@/components/bestsellers-section").then((mod) => mod.BestsellersSection), {
  ssr: true,
  loading: () => <div className="h-[400px] w-full animate-pulse bg-earth/5 rounded-3xl my-8" />,
});

const PersonalizedRecommendations = dynamic(() => import("@/components/personalized-recommendations").then((mod) => mod.PersonalizedRecommendations), {
  ssr: true,
  loading: () => <div className="h-[350px] w-full animate-pulse bg-earth/5 rounded-3xl my-8" />,
});
import { categories } from "@/lib/data";
import { 
  ArrowRight, Shield, Truck, Award, Leaf, 
  Sparkles, ShoppingBag, Play, MapPin, Star, X, ChevronRight
} from "lucide-react";

const trustBadges = [
  { icon: Shield, label: "Lab Tested", description: "100% certified" },
  { icon: Truck, label: "Free Shipping", description: "On orders ₹499+" },
  { icon: Award, label: "Export Quality", description: "Premium grade" },
  { icon: Leaf, label: "100% Natural", description: "No preservatives" },
];

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ValleyNuts",
  url: "https://www.valleynuts.shop",
  logo: "https://www.valleynuts.shop/logo.png",
  description:
    "Authentic Kashmiri dry fruits — Mamra almonds, walnuts, saffron & apricots — sourced directly from farms across Jammu & Kashmir. Lab-tested, FSSAI certified.",
  address: {
    "@type": "PostalAddress",
    addressRegion: "Jammu & Kashmir",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-98765-43210",
    contactType: "customer service",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi"],
  },
  sameAs: [
    "https://www.instagram.com/valleynuts_in",
    "https://www.facebook.com/valleynuts.shop",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ValleyNuts",
  url: "https://www.valleynuts.shop",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://www.valleynuts.shop/shop?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default function Home() {
  const [labReportOpen, setLabReportOpen] = useState(false);
  return (
    <div className="flex flex-col">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      {/* ── Hero (Dynamic from CMS) ─────────────────────────────────────────── */}
      <HeroSection />

      {/* Old Hero - Hidden, using CMS HeroSection instead */}
      <section className="relative overflow-hidden bg-walnut sm:bg-transparent hidden">

        {/* ── Mobile layout (< sm) — stacked: image top, content below ── */}
        <div className="sm:hidden flex flex-col">
          {/* Image block */}
          <div className="relative w-full" style={{ height: "52vmax" }}>
            <Image
              src="/hero/hero.jpg"
              alt="Premium dry fruits from Kashmir"
              fill
              className="object-cover object-center"
              priority
              sizes="(max-width: 640px) 100vw, 1px"
            />
            {/* subtle bottom fade so image blends into dark content below */}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-walnut to-transparent" />
          </div>

          {/* Content block — dark walnut background */}
          <div className="bg-walnut px-5 pt-5 pb-8 space-y-5">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 bg-terracotta text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">
                <Sparkles className="h-3 w-3" /> FSSAI Certified
              </span>
              <span className="flex items-center gap-1 bg-white/12 text-white text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/20">
                <Star className="h-3 w-3 text-amber-400 fill-amber-400" /> 4.8 · 50K+ orders
              </span>
            </div>

            {/* Headline */}
            <div>
              <h1 className="text-[2.1rem] font-extrabold leading-[1.08] tracking-tight text-white">
                Premium Dry Fruits
                <span className="block text-terracotta">From Kashmir</span>
              </h1>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                Lab-tested almonds, walnuts, dates &amp; more — direct from Kashmiri farms with honest pricing.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex gap-3">
              <Link href="/shop" className="flex-1">
                <Button className="w-full bg-terracotta hover:bg-terracotta/90 text-white h-12 text-sm font-bold rounded-xl shadow-lg gap-2">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/gifting">
                <Button variant="outline" className="h-12 px-5 text-sm font-semibold rounded-xl border-2 border-white/30 bg-transparent text-white hover:bg-white/10">
                  Gifting
                </Button>
              </Link>
            </div>

            {/* Trust strip */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
              {trustBadges.map((badge) => (
                <div
                  key={badge.label}
                  className="shrink-0 flex items-center gap-1.5 bg-white/8 border border-white/15 rounded-xl px-3 py-2"
                >
                  <badge.icon className="h-3.5 w-3.5 text-terracotta shrink-0" />
                  <div>
                    <p className="text-[11px] font-semibold text-white leading-none">{badge.label}</p>
                    <p className="text-[10px] text-white/50 mt-0.5">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["RS","PP","AK","SG"].map((init) => (
                  <div key={init} className="h-7 w-7 rounded-full bg-gradient-to-br from-terracotta to-earth border-2 border-walnut flex items-center justify-center">
                    <span className="text-[9px] font-bold text-white">{init}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-white/60">
                <span className="text-white font-semibold">2,400+</span> orders this week
              </p>
            </div>
          </div>
        </div>

        {/* Background image for tablet/desktop only */}
        <div className="absolute inset-0 hidden sm:block">
          <Image
            src="/hero/hero.jpg"
            alt="Premium dry fruits from Kashmir"
            fill
            className="object-cover object-center"
            priority
            sizes="(max-width: 639px) 1px, 100vw"
          />
          {/* Tablet: left-heavy */}
          <div className="absolute inset-0 hidden sm:block lg:hidden bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
          {/* Desktop: left panel solid, right fades out */}
          <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-black/85 via-black/60 to-transparent" />
        </div>

        {/* ── Tablet + Desktop layout (≥ sm) ──────────────────────────────── */}
        <div className="hidden sm:flex relative z-10 min-h-[600px] lg:min-h-[720px] items-center">
          <div className="container mx-auto px-6 lg:px-8 py-20 lg:py-28">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

              {/* Left column */}
              <div className="space-y-6 lg:space-y-8">
                {/* Badges row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 bg-terracotta text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md">
                    <Sparkles className="h-3.5 w-3.5" /> FSSAI Certified
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur border border-white/25 text-white text-xs font-medium px-3 py-1.5 rounded-full">
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" /> 4.8 · 50,000+ happy customers
                  </span>
                </div>

                {/* Headline */}
                <div>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-lg">
                    Premium Dry Fruits
                    <span className="block text-terracotta mt-1">From Kashmir</span>
                  </h1>
                  <p className="mt-4 lg:mt-5 text-base lg:text-lg text-white/85 max-w-lg leading-relaxed">
                    Lab-tested almonds, walnuts, dates &amp; more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.
                  </p>
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap gap-3">
                  <Link href="/shop">
                    <Button size="lg" className="bg-terracotta hover:bg-terracotta/90 text-white px-8 h-13 text-base font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all gap-2">
                      Shop Now <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/why-us">
                    <Button size="lg" variant="outline" className="px-7 h-13 text-base font-semibold rounded-xl border-2 border-white/40 bg-white/10 backdrop-blur text-white hover:bg-white/20 gap-2">
                      <Play className="h-4 w-4" /> Our Story
                    </Button>
                  </Link>
                </div>

                {/* Trust badges */}
                <div className="flex flex-wrap gap-2.5">
                  {trustBadges.map((badge) => (
                    <div key={badge.label} className="flex items-center gap-2 bg-white/12 backdrop-blur border border-white/20 rounded-xl px-3.5 py-2 hover:bg-white/18 transition-colors">
                      <badge.icon className="h-4 w-4 text-terracotta flex-shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-white leading-none">{badge.label}</p>
                        <p className="text-[10px] text-white/55 mt-0.5">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Social proof */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex -space-x-2.5">
                    {["RS","PP","AK","SG","VK"].map((init) => (
                      <div key={init} className="h-8 w-8 rounded-full bg-gradient-to-br from-terracotta to-earth border-2 border-white flex items-center justify-center shadow-sm">
                        <span className="text-[10px] font-bold text-white">{init}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-sm text-white/80">
                      <span className="text-white font-semibold">2,400+</span> orders placed this week
                    </p>
                  </div>
                </div>
              </div>

              {/* Right column — visual card (desktop only) */}
              <div className="hidden lg:flex justify-center items-center">
                <div className="relative w-[380px] xl:w-[420px]">
                  {/* Spinning ring */}
                  <div
                    className="absolute inset-0 rounded-full border-2 border-dashed border-white/15 animate-spin"
                    style={{ animationDuration: "30s" }}
                  />
                  {/* Central orb */}
                  <div className="relative aspect-square rounded-full bg-gradient-to-br from-white/10 via-terracotta/15 to-gold/10 backdrop-blur-sm border border-white/15 flex items-center justify-center shadow-2xl">
                    <img src="/logo.png" alt="ValleyNuts" className="w-4/5 h-4/5 object-contain drop-shadow-2xl select-none" />
                  </div>

                  {/* Floating stat cards */}
                  <div className="absolute -bottom-5 -left-6 bg-white rounded-2xl shadow-2xl px-4 py-3 border border-earth/10">
                    <p className="text-2xl font-extrabold text-terracotta leading-none">50K+</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Happy Customers</p>
                  </div>
                  <div className="absolute -top-5 -right-6 bg-white rounded-2xl shadow-2xl px-4 py-3 border border-earth/10">
                    <p className="text-2xl font-extrabold text-sage leading-none">4.8 ★</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Avg. Rating</p>
                  </div>
                  <div className="absolute top-1/2 -right-10 -translate-y-1/2 bg-white rounded-2xl shadow-2xl px-3 py-2.5 border border-earth/10">
                    <p className="text-sm font-bold text-walnut leading-none">Lab Tested</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Every batch</p>
                  </div>

                  {/* Product chips orbiting */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/90 backdrop-blur rounded-full px-3 py-1.5 shadow-lg border border-earth/10">
                    <span className="text-sm">🍇</span>
                    <span className="text-xs font-semibold text-walnut">Medjool Dates</span>
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/90 backdrop-blur rounded-full px-3 py-1.5 shadow-lg border border-earth/10">
                    <span className="text-sm">🎁</span>
                    <span className="text-xs font-semibold text-walnut">Gift Boxes</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ── Bottom strip — visible on all sizes ─────────────────────────── */}
        <div className="relative z-10 border-t border-white/10 bg-black/30 backdrop-blur-sm">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 py-3 overflow-x-auto scrollbar-hide">
              {[
                { emoji: "🚚", text: "Free shipping on ₹499+" },
                { emoji: "🔬", text: "Lab tested every batch" },
                { emoji: "🌿", text: "No preservatives" },
                { emoji: "📦", text: "Delivered in 3–5 days" },
              ].map((item) => (
                <div key={item.text} className="flex-shrink-0 flex items-center gap-2 text-white/80">
                  <span className="text-base">{item.emoji}</span>
                  <span className="text-xs sm:text-sm font-medium whitespace-nowrap">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

     

      {/* Categories */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-white to-cream overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with animations */}
          <motion.div 
            className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 lg:mb-16 gap-4"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.5 }}
              >
                <Badge className="bg-terracotta/10 text-terracotta border-terracotta/20 mb-3 px-3 sm:px-4 py-1.5 text-xs sm:text-sm">
                  Browse Collection
                </Badge>
              </motion.div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-2 sm:mb-3">
                Shop by Category
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-lg mb-6">
                Premium dry fruits for every need — from daily snacking to gifting
              </p>
              {/* Use-case category tags */}
              <div className="flex gap-2 overflow-x-auto pb-4 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
                {[
                  { label: "Bestsellers", href: "/shop?sort=rating", emoji: "🔥" },
                  { label: "Everyday Snacking", href: "/shop?category=nuts", emoji: "🥜" },
                  { label: "Fitness & Protein", href: "/shop?goal=fitness", emoji: "💪" },
                  { label: "Premium/GI Tagged", href: "/shop?category=nuts&goal=brain-health", emoji: "🏔️" },
                  { label: "Gifting & Hampers", href: "/shop?category=gift-boxes", emoji: "🎁" },
                  { label: "Kids' Favourites", href: "/shop?goal=kids", emoji: "👶" },
                ].map((tag) => (
                  <Link key={tag.label} href={tag.href} className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 bg-white hover:bg-terracotta/10 hover:text-terracotta border border-earth/12 hover:border-terracotta/20 text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-all shadow-sm">
                      <span>{tag.emoji}</span>
                      {tag.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/shop" className="shrink-0">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/50 px-5 py-2.5 text-sm font-medium group">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Category Grid — 2 large featured + 4 smaller with staggered animations */}
          <motion.div 
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.2 }
              }
            }}
          >

            {/* Featured — Nuts (tall, spans 2 rows on lg) */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
                }
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link
                href="/shop?category=nuts"
                className="group relative block col-span-1 lg:row-span-2 rounded-2xl sm:rounded-3xl overflow-hidden bg-amber-50 border border-amber-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[180px] lg:min-h-0"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-50 group-hover:from-amber-200 group-hover:to-orange-100 transition-all duration-500" />
                {/* Large emoji with float animation */}
                <motion.div 
                  className="absolute -bottom-4 -right-4 text-[120px] sm:text-[140px] lg:text-[180px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  🥜
                </motion.div>
                <div className="relative z-10 p-5 sm:p-6 lg:p-8 h-full flex flex-col justify-between min-h-[180px] lg:min-h-[340px]">
                  <div>
                    <motion.span 
                      className="inline-block text-3xl sm:text-4xl mb-3 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                      whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      🥜
                    </motion.span>
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-walnut mb-1">Nuts</h3>
                    <p className="text-xs sm:text-sm text-walnut/60 leading-relaxed hidden sm:block">Kashmiri Mamra Almonds, Walnuts & Cashews</p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs font-semibold text-terracotta bg-terracotta/10 px-2.5 py-1 rounded-full">3 products</span>
                    <motion.span 
                      className="h-8 w-8 rounded-full bg-walnut/10 group-hover:bg-terracotta group-hover:text-white flex items-center justify-center transition-all duration-300"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <ArrowRight className="h-3.5 w-3.5 text-walnut group-hover:text-white transition-colors" />
                    </motion.span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Featured — Dried Fruits (tall, spans 2 rows on lg) */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
                }
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link
                href="/shop?category=dried-fruits"
                className="group relative block col-span-1 lg:row-span-2 rounded-2xl sm:rounded-3xl overflow-hidden bg-purple-50 border border-purple-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[180px] lg:min-h-0"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-100 via-violet-50 to-fuchsia-50 group-hover:from-purple-200 group-hover:to-violet-100 transition-all duration-500" />
                <motion.div 
                  className="absolute -bottom-4 -right-4 text-[120px] sm:text-[140px] lg:text-[180px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                >
                  🍇
                </motion.div>
                <div className="relative z-10 p-5 sm:p-6 lg:p-8 h-full flex flex-col justify-between min-h-[180px] lg:min-h-[340px]">
                  <div>
                    <motion.span 
                      className="inline-block text-3xl sm:text-4xl mb-3 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                      whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      🍇
                    </motion.span>
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-walnut mb-1">Dried Fruits</h3>
                    <p className="text-xs sm:text-sm text-walnut/60 leading-relaxed hidden sm:block">Apricots, Dates & Shahi Cherries from Kashmir</p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2.5 py-1 rounded-full">3 products</span>
                    <motion.span 
                      className="h-8 w-8 rounded-full bg-walnut/10 group-hover:bg-purple-500 flex items-center justify-center transition-all duration-300"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <ArrowRight className="h-3.5 w-3.5 text-walnut group-hover:text-white transition-colors" />
                    </motion.span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Cherries */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
                }
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link
                href="/shop?category=dried-fruits"
                className="group relative block col-span-1 rounded-2xl sm:rounded-3xl overflow-hidden bg-red-50 border border-red-100 shadow-sm hover:shadow-xl transition-all duration-500 min-h-[140px]"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-100 to-rose-50 group-hover:from-red-200 group-hover:to-rose-100 transition-all duration-500" />
                <motion.div 
                  className="absolute -bottom-2 -right-2 text-[80px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                >
                  🍒
                </motion.div>
                <div className="relative z-10 p-4 sm:p-5 h-full flex flex-col justify-between min-h-[140px]">
                  <div>
                    <motion.span 
                      className="inline-block text-2xl sm:text-3xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                      whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      🍒
                    </motion.span>
                    <h3 className="text-sm sm:text-base font-bold text-walnut">Shahi Cherries</h3>
                    <p className="text-[11px] sm:text-xs text-walnut/55 mt-0.5 hidden sm:block">Rare dried cherries from Shopian</p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[10px] sm:text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">Seasonal</span>
                    <motion.div
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ArrowRight className="h-3.5 w-3.5 text-walnut/40 group-hover:text-red-600 transition-all" />
                    </motion.div>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Shilajit */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
                }
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link
                href="/shop?category=mixes"
                className="group relative block col-span-1 rounded-2xl sm:rounded-3xl overflow-hidden bg-stone-50 border border-stone-200 shadow-sm hover:shadow-xl transition-all duration-500 min-h-[140px]"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-stone-100 to-amber-50 group-hover:from-stone-200 group-hover:to-amber-100 transition-all duration-500" />
                <motion.div 
                  className="absolute -bottom-2 -right-2 text-[80px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                >
                  🪨
                </motion.div>
                <div className="relative z-10 p-4 sm:p-5 h-full flex flex-col justify-between min-h-[140px]">
                  <div>
                    <motion.span 
                      className="inline-block text-2xl sm:text-3xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                      whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      🪨
                    </motion.span>
                    <h3 className="text-sm sm:text-base font-bold text-walnut">Pure Shilajit</h3>
                    <p className="text-[11px] sm:text-xs text-walnut/55 mt-0.5 hidden sm:block">Himalayan resin · 85+ minerals</p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[10px] sm:text-xs font-semibold text-stone-700 bg-stone-200 px-2 py-0.5 rounded-full">New</span>
                    <motion.div
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ArrowRight className="h-3.5 w-3.5 text-walnut/40 group-hover:text-stone-600 transition-all" />
                    </motion.div>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Honey — wide, spans 2 cols */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
                }
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="col-span-2 lg:col-span-2"
            >
              <Link
                href="/shop?category=mixes"
                className="group relative block rounded-2xl sm:rounded-3xl overflow-hidden bg-amber-50 border border-amber-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[140px]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-50 group-hover:from-amber-200 group-hover:to-yellow-100 transition-all duration-500" />
                <motion.div 
                  className="absolute -bottom-4 right-8 text-[100px] sm:text-[120px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none"
                  animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  🍯
                </motion.div>
                <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-4 min-h-[140px]">
                  <div>
                    <motion.span 
                      className="inline-block text-3xl sm:text-4xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300"
                      whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
                      transition={{ duration: 0.5 }}
                    >
                      🍯
                    </motion.span>
                    <h3 className="text-base sm:text-lg lg:text-xl font-bold text-walnut mb-1">Wild Mountain Honey</h3>
                    <p className="text-xs sm:text-sm text-walnut/60 max-w-xs hidden sm:block">Raw, unfiltered honey from Pahalgam & Gulmarg beekeepers — enzymes & propolis intact</p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-[10px] sm:text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">1 product</span>
                      <span className="text-[10px] sm:text-xs font-semibold text-walnut/50 bg-walnut/5 px-2.5 py-1 rounded-full hidden sm:inline">Raw · Unfiltered · 7,000 ft altitude</span>
                    </div>
                  </div>
                  <motion.span 
                    className="shrink-0 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-walnut/10 group-hover:bg-amber-500 flex items-center justify-center transition-all duration-300"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-walnut group-hover:text-white transition-colors" />
                  </motion.span>
                </div>
              </Link>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* Bestsellers */}
      <BestsellersSection />

      {/* Personalized Recommendations (for logged-in users) */}
      <PersonalizedRecommendations type="personalized" limit={4} />

      {/* Trending Products (for everyone) */}
      <PersonalizedRecommendations type="trending" limit={4} />

      {/* Reorder Quickly (for logged-in users with purchase history) */}
      <PersonalizedRecommendations type="reorder" limit={4} />

      {/* Features - ValleyNuts Difference */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-2xl mb-12 sm:mb-16">
            <span className="inline-flex items-center gap-1.5 text-sage text-xs font-bold tracking-widest uppercase mb-4">
              <span className="h-px w-5 bg-sage" /> Why Choose Us
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-walnut leading-tight mb-4">
              The ValleyNuts<br className="hidden sm:block" /> Difference
            </h2>
            <p className="text-walnut/55 text-sm sm:text-base leading-relaxed">
              From the orchards of Kashmir to your doorstep — we cut out every middleman and every shortcut.
            </p>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                icon: Shield,
                tag: "Verified",
                title: "Lab Tested",
                desc: "Every batch goes through independent third-party testing for purity, pesticides, and heavy metals before dispatch.",
                accent: "text-emerald-600",
                bg: "bg-emerald-50",
                border: "hover:border-emerald-200",
                showModalLink: true,
              },
              {
                icon: Leaf,
                tag: "No Additives",
                title: "100% Natural",
                desc: "No preservatives, artificial colours, or sulphur dioxide. What you see is exactly what grows in Kashmir.",
                accent: "text-sage",
                bg: "bg-sage/10",
                border: "hover:border-sage/30",
              },
              {
                icon: MapPin,
                tag: "GI Tagged",
                title: "Direct from Kashmir",
                desc: "Sourced directly from registered Kashmiri farmers in Budgam, Shopian, Kargil, and Pahalgam — zero middlemen.",
                accent: "text-terracotta",
                bg: "bg-terracotta/10",
                border: "hover:border-terracotta/30",
              },
              {
                icon: Award,
                tag: "Export Grade",
                title: "Premium Quality",
                desc: "Only top-grade produce selected — the same standard exported to Europe and the Middle East.",
                accent: "text-amber-600",
                bg: "bg-amber-50",
                border: "hover:border-amber-200",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className={`group relative p-6 sm:p-7 rounded-2xl bg-cream border border-earth/10 ${feature.border} hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between`}
              >
                <div>
                  <div className={`h-11 w-11 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`h-5 w-5 ${feature.accent}`} />
                  </div>
                  <span className={`text-[10px] font-bold tracking-widest uppercase ${feature.accent} mb-2 block`}>{feature.tag}</span>
                  <h3 className="text-base sm:text-lg font-bold text-walnut mb-2">{feature.title}</h3>
                  <p className="text-walnut/50 text-xs sm:text-sm leading-relaxed">{feature.desc}</p>
                </div>
                {feature.showModalLink && (
                  <button
                    onClick={() => setLabReportOpen(true)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-600 transition-colors w-fit border-b border-emerald-700/30 hover:border-emerald-600"
                  >
                    View lab report sample <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="relative bg-walnut text-white overflow-hidden">
        {/* Top separator line */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-terracotta/40 to-transparent" />
        {/* Bottom separator line */}
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Ambient glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-terracotta/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-80 bg-gold/6 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {[
              { value: "50K+", label: "Happy Customers", sub: "Across India", icon: "👥" },
              { value: "100%", label: "Natural & Pure",   sub: "No additives ever", icon: "🌿" },
              { value: "4.8★", label: "Average Rating",   sub: "Verified reviews", icon: "⭐" },
              { value: "3–5d", label: "Delivery",         sub: "Pan India shipping", icon: "🚚" },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="relative group px-6 sm:px-10 py-10 sm:py-12 text-center border-r border-white/8 last:border-r-0 [&:nth-child(2)]:border-r-white/8 [&:nth-child(1)]:border-r-white/8 max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(3)]:border-t max-lg:[&:nth-child(3)]:border-t-white/8 max-lg:[&:nth-child(4)]:border-t max-lg:[&:nth-child(4)]:border-t-white/8"
              >
                {/* Hover shimmer */}
                <div className="absolute inset-0 bg-gradient-to-b from-terracotta/0 to-terracotta/0 group-hover:from-terracotta/5 group-hover:to-transparent transition-all duration-500 pointer-events-none" />

                {/* Icon pill */}
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-white/6 border border-white/10 mb-4 text-xl group-hover:bg-terracotta/15 group-hover:border-terracotta/30 transition-all duration-300">
                  {stat.icon}
                </div>

                <p className="text-4xl sm:text-5xl lg:text-6xl font-black text-terracotta leading-none mb-2 tracking-tight tabular-nums">
                  {stat.value}
                </p>
                <p className="text-white font-semibold text-sm sm:text-base mb-1">{stat.label}</p>
                <p className="text-white/35 text-[11px] sm:text-xs tracking-wide">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Certifications */}
      <section className="py-20 sm:py-24 lg:py-32 bg-walnut relative overflow-hidden">
        {/* Rich layered background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-terracotta/8 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold/6 rounded-full blur-[100px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_70%_20%,_rgba(180,90,40,0.1)_0%,_transparent_70%)]" />
          {/* Subtle grid texture */}
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 xl:gap-28 items-center">

            {/* Left — content */}
            <div>
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gold/10 border border-gold/20 mb-8">
                <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
                <span className="text-gold text-[11px] font-bold tracking-[0.18em] uppercase">Certifying Quality</span>
              </div>

              <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-white leading-[1.08] mb-5 tracking-tight">
                Every Batch<br /> Tested.
                <span className="block text-terracotta mt-1.5">Every Standard Met.</span>
              </h2>

              <p className="text-cream/50 text-sm sm:text-base leading-relaxed mb-10 max-w-[420px]">
                We source directly from Kashmiri farms and run every batch through independent third-party labs before it ships. Not once. Every. Single. Time.
              </p>

              {/* Quality process steps — timeline style */}
              <div className="relative mb-10">
                {/* Vertical connector line */}
                <div className="absolute left-[11px] top-5 bottom-5 w-px bg-gradient-to-b from-terracotta/50 via-terracotta/20 to-transparent" />
                <div className="space-y-4">
                  {[
                    { step: "01", label: "Hand-harvested at peak quality" },
                    { step: "02", label: "Farm-level quality inspection" },
                    { step: "03", label: "Independent lab testing for pesticides & heavy metals" },
                    { step: "04", label: "FSSAI compliance check before dispatch" },
                  ].map((s, i) => (
                    <div key={s.step} className="flex items-center gap-4 group/step">
                      <span className="relative h-6 w-6 rounded-full bg-terracotta/20 border border-terracotta/50 flex items-center justify-center shrink-0 group-hover/step:bg-terracotta/35 group-hover/step:border-terracotta/70 transition-all duration-200 z-10">
                        <span className="text-terracotta text-[9px] font-black">{s.step}</span>
                      </span>
                      <div className="flex items-center gap-2.5 flex-1 px-3.5 py-2.5 rounded-xl bg-white/0 group-hover/step:bg-white/5 border border-transparent group-hover/step:border-white/10 transition-all duration-200">
                        <p className="text-cream/65 text-sm group-hover/step:text-cream/90 transition-colors duration-200">{s.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cert badges — enhanced */}
              <div className="grid grid-cols-2 gap-2 mb-9">
                {[
                  { name: "FSSAI", desc: "Food Safety Authority", icon: "🏛️" },
                  { name: "ISO 22000", desc: "Food Safety Management", icon: "📋" },
                  { name: "HACCP", desc: "Hazard Analysis Certified", icon: "🔬" },
                  { name: "GMP", desc: "Good Manufacturing Practice", icon: "🏭" },
                ].map((cert) => (
                  <div
                    key={cert.name}
                    className="group/cert relative flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/5 border border-white/8 hover:bg-white/9 hover:border-white/18 transition-all duration-250 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent opacity-0 group-hover/cert:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    <div className="h-9 w-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center shrink-0 text-base group-hover/cert:bg-terracotta/20 group-hover/cert:border-terracotta/30 transition-all duration-250">
                      {cert.icon}
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold leading-none tracking-wide">{cert.name}</p>
                      <p className="text-cream/35 text-[10px] mt-1 leading-tight">{cert.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Link href="/why-us">
                <Button className="group/btn bg-terracotta hover:bg-terracotta/85 text-white px-7 h-12 rounded-2xl text-sm font-semibold shadow-xl shadow-terracotta/25 gap-2.5 transition-all duration-200 hover:shadow-terracotta/40 hover:scale-[1.02]">
                  See Our Quality Process
                  <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
                </Button>
              </Link>
            </div>

            {/* Right — stat cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[
                {
                  value: "6-Step",
                  label: "Quality Process",
                  sub: "Farm to your doorstep",
                  icon: "✅",
                  accent: true,
                },
                {
                  value: "100%",
                  label: "Lab Tested",
                  sub: "Every single batch",
                  icon: "🔬",
                  accent: false,
                },
                {
                  value: "5+",
                  label: "Sourcing Regions",
                  sub: "Across Kashmir & Ladakh",
                  icon: "🗺️",
                  accent: false,
                },
                {
                  value: "Zero",
                  label: "Preservatives",
                  sub: "Always 100% natural",
                  icon: "🌿",
                  accent: false,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`relative rounded-3xl p-6 sm:p-7 border overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                    item.accent
                      ? "bg-gradient-to-br from-terracotta/30 to-terracotta/15 border-terracotta/40 hover:border-terracotta/60 hover:shadow-terracotta/20"
                      : "bg-gradient-to-br from-white/8 to-white/3 border-white/10 hover:border-white/22 hover:shadow-black/30"
                  }`}
                >
                  {/* Corner accent glow */}
                  {item.accent && (
                    <>
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-terracotta/30 rounded-full blur-2xl pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-br from-terracotta/10 to-transparent pointer-events-none" />
                    </>
                  )}
                  {!item.accent && (
                    <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none group-hover:bg-white/8 transition-all duration-300" />
                  )}

                  {/* Icon */}
                  <div className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl mb-5 text-xl relative z-10 ${
                    item.accent ? "bg-terracotta/30 border border-terracotta/50" : "bg-white/8 border border-white/12"
                  }`}>
                    {item.icon}
                  </div>

                  <p className="text-3xl sm:text-[2.5rem] font-black text-white leading-none mb-2 relative z-10 tracking-tight">
                    {item.value}
                  </p>
                  <p className={`text-sm font-bold relative z-10 mb-1 ${item.accent ? "text-cream/95" : "text-cream/80"}`}>
                    {item.label}
                  </p>
                  <p className="text-cream/35 text-xs relative z-10 leading-snug">{item.sub}</p>

                  {/* Bottom shimmer line */}
                  <div className={`absolute bottom-0 left-0 right-0 h-px ${item.accent ? "bg-gradient-to-r from-transparent via-terracotta/60 to-transparent" : "bg-gradient-to-r from-transparent via-white/15 to-transparent"}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sourcing Regions & Farmer Stories */}
      <section className="py-16 bg-cream border-t border-earth/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2 block">Our Roots</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut">Sourced from the Heart of Kashmir</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">We partner directly with smallholder farmers in specific micro-regions known for producing the absolute best quality.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { region: "Budgam", crop: "Mamra Almonds", farmer: "Abid & family", story: "Harvesting rare Mamra almonds using traditional mountain spring irrigation.", icon: "🏔️" },
              { region: "Shopian", crop: "Kashmiri Walnuts", farmer: "Gulzar Ahmad", story: "Tending to 80-year-old walnut heritage trees for unmatched rich oil content.", icon: "🌳" },
              { region: "Kargil", crop: "Dried Apricots", farmer: "Fatima Bi", story: "Sun-drying sweet, golden apricots naturally on terraces at 8,000 ft altitude.", icon: "☀️" },
              { region: "Pahalgam", crop: "Wild Mountain Honey", farmer: "Mohammad Yusuf", story: "Migrating beehives along high-altitude wildflower meadows for raw honey.", icon: "🐝" },
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-earth/8 p-5 hover:shadow-lg transition-all duration-300">
                <span className="text-3xl mb-3 block">{item.icon}</span>
                <span className="text-[10px] font-bold text-terracotta tracking-widest uppercase">{item.region}</span>
                <h3 className="text-base font-bold text-walnut mt-1">{item.crop}</h3>
                <p className="text-xs text-walnut/50 mt-1 italic font-medium">By {item.farmer}</p>
                <p className="text-xs text-walnut/70 mt-3 leading-relaxed">"{item.story}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 lg:py-24 bg-cream relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-72 h-72 bg-terracotta/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="h-px w-8 bg-terracotta" />
                <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Customer Love</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-3 leading-tight">
                50,000+ Happy
                <span className="block text-terracotta">Customers Can't Be Wrong</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-lg">
                Real reviews from real customers — unfiltered, unedited.
              </p>
            </div>

            {/* Aggregate rating pill */}
            <div className="shrink-0 flex items-center gap-4 bg-white border border-earth/15 rounded-2xl px-6 py-4 shadow-sm self-start lg:self-auto">
              <div className="text-center">
                <p className="text-4xl font-black text-walnut leading-none">4.8</p>
                <div className="flex gap-0.5 mt-1 justify-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                  ))}
                </div>
              </div>
              <div className="w-px h-10 bg-earth/15" />
              <div>
                <p className="text-sm font-semibold text-walnut">4,200+ reviews</p>
                <p className="text-xs text-muted-foreground mt-0.5">Across all products</p>
              </div>
            </div>
          </div>

          {/* Reviews grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {[
              {
                name: "Priya Sharma",
                location: "Mumbai",
                product: "Kashmiri Walnuts",
                text: "The quality of Kashmiri walnuts is exceptional. Fresh, crunchy, and perfectly packed. I've tried many brands but nothing comes close to this.",
                rating: 5,
                verified: true,
                date: "2 weeks ago",
                avatar: "PS",
                avatarColor: "bg-purple-100 text-purple-700",
              },
              {
                name: "Rahul Kumar",
                location: "Delhi",
                product: "Premium Almonds",
                text: "Best dry fruits I've ever purchased online. The packaging is premium and delivery was super fast. The almonds are so fresh you can smell them through the bag!",
                rating: 5,
                verified: true,
                date: "1 month ago",
                avatar: "RK",
                avatarColor: "bg-blue-100 text-blue-700",
                featured: true,
              },
              {
                name: "Anita Patel",
                location: "Bangalore",
                product: "Kashmiri Walnuts",
                text: "Love the transparency in sourcing. Knowing exactly where my food comes from makes it even more special. The walnuts are my daily snack now.",
                rating: 5,
                verified: true,
                date: "3 weeks ago",
                avatar: "AP",
                avatarColor: "bg-green-100 text-green-700",
              },
              {
                name: "Vikram Singh",
                location: "Pune",
                product: "Kashmiri Saffron",
                text: "Ordered the Kashmiri Saffron for my family — they absolutely love the aroma. Finally pure saffron we can trust. Will be a repeat customer for sure.",
                rating: 5,
                verified: true,
                date: "1 week ago",
                avatar: "VS",
                avatarColor: "bg-orange-100 text-orange-700",
              },
              {
                name: "Deepa Nair",
                location: "Chennai",
                product: "Festive Gift Box",
                text: "Gifted the festive box to my parents for Diwali. The presentation was stunning and the quality was top-notch. Got so many compliments. Ordering again this year!",
                rating: 5,
                verified: true,
                date: "5 days ago",
                avatar: "DN",
                avatarColor: "bg-rose-100 text-rose-700",
              },
              {
                name: "Arjun Mehta",
                location: "Hyderabad",
                product: "Mamra Almonds",
                text: "The Mamra almonds are pure gold — crisp, rich in natural oils, and nothing like standard store almonds. Perfect for my health goals. Reordered 3 times already.",
                rating: 5,
                verified: true,
                date: "2 months ago",
                avatar: "AM",
                avatarColor: "bg-amber-100 text-amber-700",
              },
            ].map((review, idx) => (
              <div
                key={idx}
                className={`relative flex flex-col rounded-2xl sm:rounded-3xl p-5 sm:p-6 border transition-all hover:-translate-y-0.5 hover:shadow-xl ${
                  review.featured
                    ? "bg-walnut text-white border-walnut shadow-lg shadow-walnut/20 md:row-span-1"
                    : "bg-white border-earth/12 shadow-sm"
                }`}
              >
                {/* Quote mark */}
                <span
                  className={`absolute top-4 right-5 text-5xl font-serif leading-none select-none ${
                    review.featured ? "text-white/10" : "text-earth/10"
                  }`}
                >
                  "
                </span>

                {/* Stars + product tag */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-0.5">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          review.featured ? "fill-gold text-gold" : "fill-gold text-gold"
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                      review.featured
                        ? "bg-white/15 text-cream/80"
                        : "bg-terracotta/8 text-terracotta"
                    }`}
                  >
                    {review.product}
                  </span>
                </div>

                {/* Review text */}
                <p
                  className={`text-sm sm:text-base leading-relaxed flex-1 mb-5 ${
                    review.featured ? "text-cream/85" : "text-walnut/75"
                  }`}
                >
                  "{review.text}"
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        review.featured ? "bg-white/15 text-white" : review.avatarColor
                      }`}
                    >
                      {review.avatar}
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold leading-none ${
                          review.featured ? "text-white" : "text-walnut"
                        }`}
                      >
                        {review.name}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${
                          review.featured ? "text-cream/50" : "text-muted-foreground"
                        }`}
                      >
                        {review.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {review.verified && (
                      <span
                        className={`text-[10px] font-semibold flex items-center gap-1 ${
                          review.featured ? "text-sage" : "text-sage"
                        }`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full bg-sage/20 flex items-center justify-center text-[8px]">✓</span>
                        Verified
                      </span>
                    )}
                    <span
                      className={`text-[10px] ${
                        review.featured ? "text-cream/35" : "text-muted-foreground/60"
                      }`}
                    >
                      · {review.date}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* See All Reviews Link */}
          <div className="mt-8 text-center">
            <Link href="/reviews" className="inline-flex items-center gap-1.5 text-sm font-bold text-terracotta hover:text-terracotta/80 transition-colors group">
              See All Customer Reviews <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Bottom CTA */}
          <div className="mt-10 sm:mt-12 text-center">
            <p className="text-muted-foreground text-sm mb-4">
              Join thousands of happy customers across India
            </p>
            <Link href="/shop">
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all">
                Shop Now & Experience the Difference
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Comparison strip */}
      <section className="py-16 bg-gradient-to-b from-cream to-white border-y border-earth/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2 block">Transparency</span>
            <h3 className="text-2xl sm:text-3xl font-bold text-walnut">The ValleyNuts Difference</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">Why buying direct and tested matters</p>
          </div>
          <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-earth/10 bg-white shadow-sm">
            <div className="grid grid-cols-3 bg-walnut text-white text-xs sm:text-sm font-bold py-3.5 px-4">
              <div>Feature</div>
              <div className="text-center text-terracotta">ValleyNuts</div>
              <div className="text-center text-stone-400">Typical Dry Fruits</div>
            </div>
            {[
              { feature: "Origin", valley: "100% Kashmir (GI Tagged)", typical: "Unlabeled (often Iranian/US sold as Kashmiri)" },
              { feature: "Lab Testing", valley: "Tested every batch (Pesticides, Heavy Metals)", typical: "No verification (high chemical load)" },
              { feature: "Supply Chain", valley: "Direct from farm, zero middlemen", typical: "4-5 middlemen (inflated pricing)" },
              { feature: "Harvest Time", valley: "Latest season crop only", typical: "Cold-stored up to 2 years" },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 text-xs sm:text-sm py-4 px-4 border-b border-earth/6 last:border-b-0 items-center">
                <div className="font-bold text-walnut">{row.feature}</div>
                <div className="text-center text-emerald-700 font-semibold bg-emerald-50 py-1.5 rounded-lg border border-emerald-100 mx-1">✓ {row.valley}</div>
                <div className="text-center text-stone-500 mx-1">{row.typical}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Teaser Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <span className="text-sage text-xs font-bold tracking-widest uppercase mb-2 block">Valley Chronicles</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut">From Our Blog</h2>
            </div>
            <Link href="/blog" className="text-xs sm:text-sm font-bold text-terracotta hover:underline flex items-center gap-1 group">
              Read All Articles <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                slug: "kashmiri-vs-california-almonds",
                title: "Kashmiri vs California Almonds — What's the Difference?",
                excerpt: "Discover why Kashmiri Mamra almonds are superior in oil content, taste, and nutrition compared to large California almonds.",
                date: "June 8, 2026",
                readTime: "5 min read",
                emoji: "🥜"
              },
              {
                slug: "what-gi-tag-means-for-walnuts",
                title: "What GI Tag Means for Kashmiri Walnuts",
                excerpt: "Learn how the Geographical Indication (GI) tag guarantees authenticity, premium quality, and supports local farm families.",
                date: "May 24, 2026",
                readTime: "4 min read",
                emoji: "🏔️"
              },
              {
                slug: "how-to-detect-adulterated-dry-fruits",
                title: "How to Detect Adulterated Dry Fruits",
                excerpt: "Simple home tests to detect sulphur dioxide, artificial coloring, and stale produce in your everyday dry fruits.",
                date: "May 12, 2026",
                readTime: "6 min read",
                emoji: "🔬"
              }
            ].map((post, idx) => (
              <Link key={idx} href={`/blog/${post.slug}`} className="group flex flex-col bg-cream/30 border border-earth/8 hover:border-terracotta/20 hover:bg-white rounded-2xl p-5 hover:shadow-lg transition-all duration-300">
                <span className="text-4xl mb-4 block group-hover:scale-110 transition-transform duration-300">{post.emoji}</span>
                <span className="text-[10px] text-muted-foreground font-semibold">{post.date} · {post.readTime}</span>
                <h3 className="text-base font-bold text-walnut mt-2 group-hover:text-terracotta transition-colors line-clamp-2 leading-snug">{post.title}</h3>
                <p className="text-xs text-walnut/60 mt-2 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                <span className="text-xs font-bold text-terracotta mt-4 inline-flex items-center gap-1">
                  Read Article <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — final section */}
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
            <span className="block text-terracotta mt-1">Kashmir's Best</span>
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

      {/* Lab Report Modal */}
      <AnimatePresence>
        {labReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLabReportOpen(false)}
            />
            {/* Modal Content */}
            <motion.div
              className="relative bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-earth/10 overflow-hidden"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <button
                onClick={() => setLabReportOpen(false)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-muted flex items-center justify-center hover:bg-black/5"
              >
                <X className="h-4 w-4 text-walnut" />
              </button>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-walnut">Lab Testing Certificate</h3>
                  <p className="text-xs text-muted-foreground">Sample Report · Batch #VN-2026-A</p>
                </div>
              </div>
              <div className="space-y-3 text-xs sm:text-sm border border-earth/10 rounded-2xl p-4 bg-muted/30">
                <div className="flex justify-between border-b border-earth/6 pb-2">
                  <span className="font-semibold text-walnut">Parameter</span>
                  <span className="font-semibold text-walnut">Result</span>
                </div>
                <div className="flex justify-between">
                  <span>Moisture Content</span>
                  <span className="text-emerald-700 font-bold">4.2% (Pass)</span>
                </div>
                <div className="flex justify-between">
                  <span>Aflatoxins (B1, B2, G1, G2)</span>
                  <span className="text-emerald-700 font-bold">Not Detected (Pass)</span>
                </div>
                <div className="flex justify-between">
                  <span>Pesticide Residue (34+ tested)</span>
                  <span className="text-emerald-700 font-bold">Not Detected (Pass)</span>
                </div>
                <div className="flex justify-between">
                  <span>Heavy Metals (Pb, Cd, As)</span>
                  <span className="text-emerald-700 font-bold">Below limit (Pass)</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4 leading-normal">
                ValleyNuts certifies that every single batch is verified by NABL-accredited third-party laboratories. You can download the full sample certificate below.
              </p>
              <div className="mt-6 flex gap-3">
                <a
                  href="/lab-report-sample.pdf"
                  target="_blank"
                  className="flex-1 text-center py-2.5 bg-walnut hover:bg-walnut/90 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all"
                >
                  Download PDF Report
                </a>
                <button
                  onClick={() => setLabReportOpen(false)}
                  className="flex-1 py-2.5 border border-earth/20 hover:bg-muted text-walnut text-xs sm:text-sm font-bold rounded-xl transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
