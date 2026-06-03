"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ShoppingBag, Check, MapPin, Zap, Heart } from "lucide-react";
import { Product } from "@/lib/data";
import { useCart } from "@/lib/store";
import { Toast, useToast } from "./toast";

interface BestsellerCardProps {
  product: Product;
  rank: number;
  rankColor: string;
  discount: number;
  pricePer100g: number;
  emoji: string;
  gradient: string;
}

export function BestsellerCard({
  product,
  rank,
  rankColor,
  discount,
  pricePer100g,
  emoji,
  gradient,
}: BestsellerCardProps) {
  const { addItem } = useCart();
  const { toast, showToast, hideToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const variant = product.variants[0];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    addItem(product, variant, 1);
    setTimeout(() => setIsAdding(false), 1800);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted((v) => !v);
  };

  const highlight =
    product.goals.includes("fitness")
      ? `${product.nutritionFacts.protein}g protein / serving`
      : product.goals.includes("heart-health")
      ? "Rich in Omega-3"
      : product.goals.includes("energy")
      ? "Natural energy boost"
      : product.goals.includes("brain-health")
      ? "Brain-boosting Omega-3"
      : product.goals.includes("kids")
      ? "Kids love it"
      : `${product.nutritionFacts.calories} kcal / serving`;

  return (
    <>
      <Link href={`/product/${product.slug}`} className="group block h-full">
        <motion.div
          className="relative flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-earth/8 shadow-sm hover:shadow-xl transition-shadow duration-300"
          whileHover={{ y: -4 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {/* ── Image / visual area ── */}
          <div className={`relative aspect-[4/3] bg-gradient-to-br ${gradient} overflow-hidden`}>
            {/* Rank badge */}
            <div className={`absolute top-3 left-3 z-10 h-7 w-7 rounded-full ${rankColor} flex items-center justify-center text-[11px] font-black shadow-md`}>
              #{rank}
            </div>

            {/* Wishlist */}
            <motion.button
              onClick={handleWishlist}
              className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              whileTap={{ scale: 0.85 }}
            >
              <Heart
                className={`h-3.5 w-3.5 transition-colors ${wishlisted ? "fill-red-500 text-red-500" : "text-walnut/40"}`}
              />
            </motion.button>

            {/* Discount badge */}
            {discount > 0 && (
              <div className="absolute top-3 right-12 z-10 bg-terracotta text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                -{discount}%
              </div>
            )}

            {/* Emoji */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-7xl drop-shadow-md select-none">{emoji}</span>
            </motion.div>

            {/* Decorative bg circles */}
            <div className="absolute -bottom-6 -right-6 w-28 h-28 rounded-full bg-white/20" />
            <div className="absolute top-3 left-12 w-8 h-8 rounded-full bg-white/15" />

            {/* Hover overlay — Quick add */}
            <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
              <motion.button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 bg-walnut/90 backdrop-blur-sm text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-walnut transition-colors shadow-lg"
                whileTap={{ scale: 0.97 }}
              >
                <AnimatePresence mode="wait">
                  {isAdding ? (
                    <motion.span
                      key="added"
                      className="flex items-center gap-1.5"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Check className="h-4 w-4 text-sage" /> Added!
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      className="flex items-center gap-1.5"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <ShoppingBag className="h-4 w-4" /> Quick Add · ₹{variant.price}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* ── Content area ── */}
          <div className="flex flex-col flex-1 p-4 sm:p-5">
            {/* Rating + Origin row */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/80 rounded-full px-2 py-0.5">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span className="text-[11px] font-bold text-amber-700">{product.rating}</span>
                </div>
                <span className="text-[11px] text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
              </div>
              {product.origin?.toLowerCase().includes("kashmir") && (
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                  🏔 Kashmir
                </span>
              )}
            </div>

            {/* Name */}
            <h3 className="font-black text-walnut text-sm sm:text-base leading-snug mb-1.5 group-hover:text-terracotta transition-colors line-clamp-1 tracking-tight">
              {product.name}
            </h3>

            {/* Description */}
            <p className="text-[12px] sm:text-xs text-muted-foreground line-clamp-2 mb-3.5 leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Highlight stat */}
            <div className="flex items-center gap-1.5 mb-3 py-1.5 px-3 bg-terracotta/5 border border-terracotta/12 rounded-lg">
              <Zap className="h-3 w-3 text-terracotta shrink-0" />
              <span className="text-[11px] font-semibold text-terracotta">{highlight}</span>
            </div>

            {/* Origin + FSSAI */}
            <div className="flex items-center gap-1.5 mb-4">
              <span className="flex items-center gap-1 text-[11px] text-earth/80 font-medium bg-earth/6 border border-earth/12 px-2 py-0.5 rounded-full truncate max-w-[140px]">
                <MapPin className="h-2.5 w-2.5 shrink-0" />
                {product.origin}
              </span>
              {product.certifications.includes("FSSAI") && (
                <span className="text-[11px] text-muted-foreground font-medium">✓ FSSAI</span>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-earth/8 mb-4" />

            {/* Price + Add button */}
            <div className="mt-auto flex items-center justify-between gap-2">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-walnut">₹{variant.price}</span>
                  {variant.compareAtPrice && (
                    <span className="text-xs text-muted-foreground/70 line-through">₹{variant.compareAtPrice}</span>
                  )}
                </div>
                <span className="text-[10px] text-earth/60 font-medium">₹{pricePer100g}/100g</span>
              </div>

              <motion.button
                onClick={handleAddToCart}
                className={`flex items-center gap-1.5 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all duration-200 shrink-0 ${
                  isAdding
                    ? "bg-sage shadow-sage/20"
                    : "bg-terracotta hover:bg-terracotta/90 shadow-terracotta/20 hover:shadow-lg hover:shadow-terracotta/25"
                }`}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03 }}
              >
                <AnimatePresence mode="wait">
                  {isAdding ? (
                    <motion.span
                      key="done"
                      className="flex items-center gap-1"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Check className="h-3.5 w-3.5" /> Added
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      className="flex items-center gap-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </Link>

      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={hideToast} />
    </>
  );
}
