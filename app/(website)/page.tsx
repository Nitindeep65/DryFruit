import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BestsellerCard } from "@/components/bestseller-card";
import { getBestsellers, categories } from "@/lib/data";
import { 
  ArrowRight, Shield, Truck, Award, Leaf, 
  Sparkles, Flame, ShoppingBag, Play, MapPin, Star
} from "lucide-react";

export const metadata: Metadata = {
  title: "Premium Kashmiri Dry Fruits – Buy Almonds, Walnuts, Cashews Online",
  description:
    "Shop 100% natural, lab-tested dry fruits sourced directly from Kashmir. Premium almonds, walnuts, cashews, dates & gift boxes. Free shipping on ₹499+. FSSAI certified.",
  alternates: {
    canonical: "https://www.valleynuts.shop",
  },
  openGraph: {
    title: "ValleyNuts – Premium Kashmiri Dry Fruits",
    description:
      "100% natural, lab-tested dry fruits from Kashmir. Free shipping on ₹499+.",
    url: "https://www.valleynuts.shop",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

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
    "Premium lab-tested dry fruits sourced directly from Kashmir. Almonds, walnuts, cashews, dates & more.",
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
  const bestsellers = getBestsellers();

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
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-walnut sm:bg-transparent">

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
              sizes="100vw"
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
            sizes="100vw"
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
                    <span className="text-[110px] xl:text-[130px] select-none drop-shadow-2xl">🥜</span>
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
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 lg:mb-16 gap-4">
            <div>
              <Badge className="bg-terracotta/10 text-terracotta border-terracotta/20 mb-3 px-3 sm:px-4 py-1.5 text-xs sm:text-sm">Browse Collection</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-2 sm:mb-3">Shop by Category</h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-lg">Premium dry fruits for every need — from daily snacking to gifting</p>
            </div>
            <Link href="/shop" className="shrink-0">
              <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/50 px-5 py-2.5 text-sm font-medium">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Category Grid — 2 large featured + 4 smaller */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">

            {/* Featured — Nuts (tall, spans 2 rows on lg) */}
            <Link
              href="/shop?category=nuts"
              className="group relative col-span-1 lg:row-span-2 rounded-2xl sm:rounded-3xl overflow-hidden bg-amber-50 border border-amber-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[180px] lg:min-h-0"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-50 group-hover:from-amber-200 group-hover:to-orange-100 transition-all duration-500" />
              {/* Large emoji */}
              <div className="absolute -bottom-4 -right-4 text-[120px] sm:text-[140px] lg:text-[180px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">
                🥜
              </div>
              <div className="relative z-10 p-5 sm:p-6 lg:p-8 h-full flex flex-col justify-between min-h-[180px] lg:min-h-[340px]">
                <div>
                  <span className="inline-block text-3xl sm:text-4xl mb-3 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🥜</span>
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-walnut mb-1">Nuts</h3>
                  <p className="text-xs sm:text-sm text-walnut/60 leading-relaxed hidden sm:block">Almonds, walnuts, cashews, pistachios & more</p>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs font-semibold text-terracotta bg-terracotta/10 px-2.5 py-1 rounded-full">5 products</span>
                  <span className="h-8 w-8 rounded-full bg-walnut/10 group-hover:bg-terracotta group-hover:text-white flex items-center justify-center transition-all duration-300">
                    <ArrowRight className="h-3.5 w-3.5 text-walnut group-hover:text-white transition-colors" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Featured — Dried Fruits (tall, spans 2 rows on lg) */}
            <Link
              href="/shop?category=dried-fruits"
              className="group relative col-span-1 lg:row-span-2 rounded-2xl sm:rounded-3xl overflow-hidden bg-purple-50 border border-purple-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[180px] lg:min-h-0"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-100 via-violet-50 to-fuchsia-50 group-hover:from-purple-200 group-hover:to-violet-100 transition-all duration-500" />
              <div className="absolute -bottom-4 -right-4 text-[120px] sm:text-[140px] lg:text-[180px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">
                🍇
              </div>
              <div className="relative z-10 p-5 sm:p-6 lg:p-8 h-full flex flex-col justify-between min-h-[180px] lg:min-h-[340px]">
                <div>
                  <span className="inline-block text-3xl sm:text-4xl mb-3 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🍇</span>
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-walnut mb-1">Dried Fruits</h3>
                  <p className="text-xs sm:text-sm text-walnut/60 leading-relaxed hidden sm:block">Dates, raisins, figs, apricots & berries</p>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2.5 py-1 rounded-full">3 products</span>
                  <span className="h-8 w-8 rounded-full bg-walnut/10 group-hover:bg-purple-500 flex items-center justify-center transition-all duration-300">
                    <ArrowRight className="h-3.5 w-3.5 text-walnut group-hover:text-white transition-colors" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Seeds */}
            <Link
              href="/shop?category=seeds"
              className="group relative col-span-1 rounded-2xl sm:rounded-3xl overflow-hidden bg-green-50 border border-green-100 shadow-sm hover:shadow-xl transition-all duration-500 min-h-[140px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-emerald-50 group-hover:from-green-200 group-hover:to-emerald-100 transition-all duration-500" />
              <div className="absolute -bottom-2 -right-2 text-[80px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">🌱</div>
              <div className="relative z-10 p-4 sm:p-5 h-full flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="inline-block text-2xl sm:text-3xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🌱</span>
                  <h3 className="text-sm sm:text-base font-bold text-walnut">Seeds</h3>
                  <p className="text-[11px] sm:text-xs text-walnut/55 mt-0.5 hidden sm:block">Chia, flax, pumpkin & sunflower</p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] sm:text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">1 product</span>
                  <ArrowRight className="h-3.5 w-3.5 text-walnut/40 group-hover:text-green-600 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </Link>

            {/* Trail Mixes */}
            <Link
              href="/shop?category=mixes"
              className="group relative col-span-1 rounded-2xl sm:rounded-3xl overflow-hidden bg-orange-50 border border-orange-100 shadow-sm hover:shadow-xl transition-all duration-500 min-h-[140px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-amber-50 group-hover:from-orange-200 group-hover:to-amber-100 transition-all duration-500" />
              <div className="absolute -bottom-2 -right-2 text-[80px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">🥣</div>
              <div className="relative z-10 p-4 sm:p-5 h-full flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="inline-block text-2xl sm:text-3xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🥣</span>
                  <h3 className="text-sm sm:text-base font-bold text-walnut">Trail Mixes</h3>
                  <p className="text-[11px] sm:text-xs text-walnut/55 mt-0.5 hidden sm:block">Ready-to-eat healthy blends</p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] sm:text-xs font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">1 product</span>
                  <ArrowRight className="h-3.5 w-3.5 text-walnut/40 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </Link>

            {/* Nut Butters */}
            <Link
              href="/shop?category=nut-butters"
              className="group relative col-span-1 rounded-2xl sm:rounded-3xl overflow-hidden bg-yellow-50 border border-yellow-100 shadow-sm hover:shadow-xl transition-all duration-500 min-h-[140px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 to-amber-50 group-hover:from-yellow-200 group-hover:to-amber-100 transition-all duration-500" />
              <div className="absolute -bottom-2 -right-2 text-[80px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">🫙</div>
              <div className="relative z-10 p-4 sm:p-5 h-full flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="inline-block text-2xl sm:text-3xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🫙</span>
                  <h3 className="text-sm sm:text-base font-bold text-walnut">Nut Butters</h3>
                  <p className="text-[11px] sm:text-xs text-walnut/55 mt-0.5 hidden sm:block">Pure, creamy almond & cashew spreads</p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] sm:text-xs font-semibold text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">1 product</span>
                  <ArrowRight className="h-3.5 w-3.5 text-walnut/40 group-hover:text-yellow-600 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </Link>

            {/* Gift Boxes — wide, spans 2 cols on mobile & lg */}
            <Link
              href="/shop?category=gift-boxes"
              className="group relative col-span-2 lg:col-span-2 rounded-2xl sm:rounded-3xl overflow-hidden bg-rose-50 border border-rose-100 shadow-sm hover:shadow-2xl transition-all duration-500 min-h-[140px]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-rose-100 via-pink-50 to-fuchsia-50 group-hover:from-rose-200 group-hover:to-pink-100 transition-all duration-500" />
              <div className="absolute -bottom-4 right-8 text-[100px] sm:text-[120px] leading-none opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500 select-none">🎁</div>
              <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-4 min-h-[140px]">
                <div>
                  <span className="inline-block text-3xl sm:text-4xl mb-2 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">🎁</span>
                  <h3 className="text-base sm:text-lg lg:text-xl font-bold text-walnut mb-1">Gift Boxes</h3>
                  <p className="text-xs sm:text-sm text-walnut/60 max-w-xs hidden sm:block">Curated premium boxes for festivals, weddings & corporate gifting</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[10px] sm:text-xs font-semibold text-rose-600 bg-rose-100 px-2.5 py-1 rounded-full">2 products</span>
                    <span className="text-[10px] sm:text-xs font-semibold text-walnut/50 bg-walnut/5 px-2.5 py-1 rounded-full hidden sm:inline">Custom branding available</span>
                  </div>
                </div>
                <span className="shrink-0 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-walnut/10 group-hover:bg-rose-500 flex items-center justify-center transition-all duration-300">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-walnut group-hover:text-white transition-colors" />
                </span>
              </div>
            </Link>

          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-[#FAF8F5] to-white relative overflow-hidden">
        {/* Subtle background texture */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-terracotta/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Header */}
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

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {bestsellers.slice(0, 4).map((product, index) => {
              const variant = product.variants[0];
              const discount = variant.compareAtPrice
                ? Math.round((1 - variant.price / variant.compareAtPrice) * 100)
                : 0;
              const pricePer100g = Math.round((variant.price / variant.weight) * 100);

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
                <BestsellerCard
                  key={product.id}
                  product={product}
                  rank={index + 1}
                  rankColor={rankColors[index]}
                  discount={discount}
                  pricePer100g={pricePer100g}
                  emoji={categoryEmoji[product.category] || "🥜"}
                  gradient={categoryGradient[product.category] || categoryGradient.nuts}
                />
              );
            })}
          </div>

          {/* Bottom trust strip */}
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

      {/* Features - Fully Responsive */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <Badge className="bg-sage/10 text-sage border-sage/20 mb-3 sm:mb-4 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm">Why Choose Us</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-3 sm:mb-4">The ValleyNuts Difference</h2>
            <p className="text-muted-foreground text-sm sm:text-base lg:text-lg max-w-2xl mx-auto px-4">We're committed to delivering the finest quality dry fruits with complete transparency</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {[
              { icon: Shield, title: "Lab Tested", desc: "Every batch tested for purity and quality assurance" },
              { icon: Leaf, title: "100% Natural", desc: "No preservatives, additives, or artificial colors" },
              { icon: Truck, title: "Pan India Delivery", desc: "Free shipping on orders above ₹499" },
              { icon: Award, title: "Premium Grade", desc: "Export-quality selection from best farms" },
            ].map((feature, idx) => (
              <div key={idx} className="p-6 sm:p-7 lg:p-8 rounded-2xl bg-cream hover:bg-white border border-earth/10 hover:border-terracotta/30 transition-all group">
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl bg-terracotta/10 flex items-center justify-center mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 sm:h-7 sm:w-7 text-terracotta" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-walnut mb-2 sm:mb-3">{feature.title}</h3>
                <p className="text-muted-foreground text-sm sm:text-base">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter - Fully Responsive */}
      <section className="py-12 sm:py-16 lg:py-20 bg-walnut text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 text-center">
            {[
              { value: "50K+", label: "Happy Customers" },
              { value: "100%", label: "Natural Products" },
              { value: "4.8★", label: "Average Rating" },
              { value: "24h", label: "Fast Delivery" },
            ].map((stat, idx) => (
              <div key={idx} className="p-4 sm:p-6">
                <p className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-terracotta mb-1 sm:mb-2">{stat.value}</p>
                <p className="text-cream/80 text-sm sm:text-base lg:text-lg">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Certifications */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-walnut to-earth relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-terracotta/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gold/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left — content */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="h-px w-8 bg-gold" />
                <span className="text-gold text-sm font-semibold tracking-widest uppercase">Certified Quality</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-5 leading-tight">
                Every Batch Tested.
                <span className="block text-gold mt-1">Every Standard Met.</span>
              </h2>
              <p className="text-cream/65 text-sm sm:text-base lg:text-lg leading-relaxed mb-8 max-w-lg">
                We don't just claim quality — we prove it. Every batch goes through independent lab testing before it reaches you. No shortcuts, no compromises.
              </p>

              {/* Cert badges */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { name: "FSSAI", desc: "Food Safety Authority", icon: "🏛️" },
                  { name: "ISO 22000", desc: "Food Safety Management", icon: "📋" },
                  { name: "HACCP", desc: "Hazard Analysis Certified", icon: "🔬" },
                  { name: "GMP", desc: "Good Manufacturing Practice", icon: "🏭" },
                ].map((cert) => (
                  <div
                    key={cert.name}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/8 border border-white/12 hover:bg-white/12 transition-colors"
                  >
                    <span className="text-xl shrink-0">{cert.icon}</span>
                    <div>
                      <p className="text-white text-sm font-bold leading-none">{cert.name}</p>
                      <p className="text-cream/45 text-[11px] mt-0.5">{cert.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Link href="/why-us">
                <Button
                  variant="outline"
                  className="border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl text-sm font-semibold backdrop-blur-sm"
                >
                  See Our Quality Process
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Right — stat cards grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "6-Step", label: "Quality Process", sub: "Farm to pack", emoji: "✅" },
                { value: "100%", label: "Lab Tested", sub: "Every single batch", emoji: "🔬" },
                { value: "5+", label: "Sourcing Regions", sub: "Kashmir to California", emoji: "🌍" },
                { value: "Zero", label: "Preservatives", sub: "Always 100% natural", emoji: "🌿" },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className={`rounded-2xl p-5 sm:p-6 border ${
                    i === 0
                      ? "bg-terracotta/20 border-terracotta/30"
                      : "bg-white/8 border-white/12"
                  }`}
                >
                  <span className="text-2xl mb-3 block">{item.emoji}</span>
                  <p className="text-2xl sm:text-3xl font-black text-white leading-none mb-1">{item.value}</p>
                  <p className="text-cream/90 text-sm font-semibold">{item.label}</p>
                  <p className="text-cream/45 text-xs mt-0.5">{item.sub}</p>
                </div>
              ))}
            </div>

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
                product: "Fitness Trail Mix",
                text: "Love the transparency in sourcing. Knowing exactly where my food comes from makes it even more special. The trail mix is my daily gym snack now.",
                rating: 5,
                verified: true,
                date: "3 weeks ago",
                avatar: "AP",
                avatarColor: "bg-green-100 text-green-700",
              },
              {
                name: "Vikram Singh",
                location: "Pune",
                product: "Medjool Dates",
                text: "Ordered the Medjool dates for my kids — they absolutely love them. Finally a healthy snack they actually ask for. Will be a repeat customer for sure.",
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
                product: "Natural Almond Butter",
                text: "The almond butter is pure gold — literally just almonds, nothing else. No weird oils or sugar. Perfect for my protein shakes. Reordered 3 times already.",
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

      {/* CTA + Newsletter — combined final section */}
      <section className="relative overflow-hidden bg-walnut">
        {/* Background orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-terracotta/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-sage/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-0 lg:gap-16 items-stretch">

            {/* Left — main CTA */}
            <div className="py-16 sm:py-20 lg:py-24 flex flex-col justify-center">
              {/* Eyebrow */}
              <div className="flex items-center gap-2 mb-6">
                <span className="h-px w-8 bg-terracotta" />
                <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Start Today</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-6">
                Your Daily Dose of
                <span className="block text-terracotta mt-1">Kashmir's Best</span>
              </h2>

              <p className="text-cream/70 text-base sm:text-lg leading-relaxed mb-8 max-w-md">
                Premium, lab-tested dry fruits delivered to your door. No middlemen, no markups — just honest nutrition at honest prices.
              </p>

              {/* Social proof row */}
              <div className="flex flex-wrap gap-6 mb-10">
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
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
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
              <div className="flex flex-wrap gap-4 mt-8">
                {[
                  { icon: Shield, text: "FSSAI certified" },
                  { icon: Truck, text: "Free shipping ₹499+" },
                  { icon: Leaf, text: "No preservatives" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 text-cream/50 text-xs">
                    <Icon className="h-3.5 w-3.5 text-terracotta/70" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Right — newsletter card */}
            <div className="lg:border-l lg:border-white/10 py-16 sm:py-20 lg:py-24 lg:pl-16 flex flex-col justify-center">
              {/* Card */}
              <div className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-3xl p-7 sm:p-8 lg:p-10">
                {/* Icon */}
                <div className="h-14 w-14 rounded-2xl bg-terracotta/20 border border-terracotta/30 flex items-center justify-center mb-6">
                  <Sparkles className="h-7 w-7 text-terracotta" />
                </div>

                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2">
                  Get 10% off your first order
                </h3>
                <p className="text-cream/60 text-sm sm:text-base mb-6 leading-relaxed">
                  Join 12,000+ subscribers for exclusive deals, health tips, and early access to new arrivals.
                </p>

                {/* Form */}
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      className="w-full px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-cream/40 focus:outline-none focus:border-terracotta/60 focus:bg-white/15 transition-all text-sm sm:text-base"
                    />
                  </div>
                  <Button className="w-full bg-terracotta hover:bg-terracotta/90 text-white py-4 text-sm sm:text-base font-bold rounded-xl shadow-lg hover:shadow-xl transition-all">
                    Claim My 10% Off
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>

                <p className="text-cream/35 text-xs mt-4 text-center">
                  No spam, ever. Unsubscribe anytime.
                </p>

                {/* Divider */}
                <div className="flex items-center gap-3 my-6">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-cream/30 text-xs">or follow us</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* Social links */}
                <div className="flex gap-3">
                  {[
                    { label: "Instagram", handle: "@valleynuts_in", emoji: "📸" },
                    { label: "WhatsApp", handle: "Chat with us", emoji: "💬" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/8 border border-white/10 hover:bg-white/12 transition-colors cursor-pointer"
                    >
                      <span className="text-lg">{s.emoji}</span>
                      <div>
                        <p className="text-white text-xs font-semibold leading-none">{s.label}</p>
                        <p className="text-cream/40 text-[10px] mt-0.5">{s.handle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
