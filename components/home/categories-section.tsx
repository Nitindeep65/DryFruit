"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

export function CategoriesSection() {
  return (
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
  );
}
