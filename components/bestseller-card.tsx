"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ShoppingBag, Check, MapPin, Zap, Heart, TrendingUp } from "lucide-react";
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

export function BestsellerCard({ product, rank, rankColor, discount, pricePer100g, emoji, gradient }: BestsellerCardProps) {
  const { addItem } = useCart();
  const { toast, hideToast } = useToast();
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
    setWishlisted(v => !v);
  };

  const highlight =
    product.goals.includes("fitness")      ? `${product.nutritionFacts.protein}g protein / serving`
    : product.goals.includes("heart-health") ? "Rich in Omega-3"
    : product.goals.includes("energy")       ? "Natural energy boost"
    : product.goals.includes("brain-health") ? "Brain-boosting nutrients"
    : product.goals.includes("kids")         ? "Kids love it"
    : `${product.nutritionFacts.calories} kcal / serving`;

  return (
    <>
      <Link href={`/product/${product.slug}`} className="group block h-full">
        <motion.div
          className="relative flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-earth/8 shadow-sm"
          whileHover={{ y: -5, boxShadow: "0 20px 40px rgba(0,0,0,0.10)" }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {/* ── Visual area ── */}
          <div className={`relative bg-gradient-to-br ${gradient} overflow-hidden`} style={{ aspectRatio: "4/3" }}>

            {/* Rank */}
            <div className={`absolute top-3 left-3 z-10 h-7 w-7 rounded-full ${rankColor} shadow-md flex items-center justify-center text-[11px] font-black`}>
              #{rank}
            </div>

            {/* Wishlist */}
            <motion.button
              onClick={handleWishlist}
              className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center hover:bg-white transition-colors"
              whileTap={{ scale: 0.82 }}
            >
              <Heart className={`h-3.5 w-3.5 transition-colors ${wishlisted ? "fill-red-500 text-red-500" : "text-walnut/40"}`} />
            </motion.button>

            {/* Discount */}
            {discount > 0 && (
              <div className="absolute top-3 right-12 z-10 bg-terracotta text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                -{discount}%
              </div>
            )}

            {/* Product Image / Emoji Fallback */}
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                unoptimized={product.images[0].startsWith("/uploads/")}
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            ) : (
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.3 }}
              >
                <span className="text-[72px] drop-shadow-md select-none">{emoji}</span>
              </motion.div>
            )}

            {/* Subtle circles */}
            <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/15 pointer-events-none" />
            <div className="absolute top-6 left-12 w-10 h-10 rounded-full bg-white/10 pointer-events-none" />

            {/* Hover quick-add overlay */}
            <div className="absolute inset-x-3 bottom-3 translate-y-[120%] group-hover:translate-y-0 transition-transform duration-300 z-10">
              <motion.button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 bg-walnut/90 backdrop-blur-sm text-white text-sm font-bold py-2.5 rounded-xl shadow-lg hover:bg-walnut transition-colors"
                whileTap={{ scale: 0.97 }}
              >
                <AnimatePresence mode="wait">
                  {isAdding
                    ? <motion.span key="done" className="flex items-center gap-1.5" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                        <Check className="h-4 w-4 text-sage" /> Added to cart!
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
                <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/70 rounded-full px-2 py-0.5">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span className="text-[11px] font-bold text-amber-700">{product.rating}</span>
                </div>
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

            {/* Description */}
            <p className="text-[12px] text-muted-foreground line-clamp-2 leading-relaxed -mt-1">
              {product.shortDescription}
            </p>

            {/* Highlight chip */}
            <div className="flex items-center gap-1.5 py-1.5 px-3 bg-terracotta/5 border border-terracotta/10 rounded-lg w-fit">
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

            {/* Divider */}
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
                onClick={handleAddToCart}
                className={`flex items-center gap-1.5 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shrink-0 ${
                  isAdding
                    ? "bg-sage shadow-sm"
                    : "bg-terracotta hover:bg-terracotta/90 shadow-md shadow-terracotta/20 hover:shadow-lg hover:shadow-terracotta/30"
                }`}
                whileTap={{ scale: 0.93 }}
                whileHover={{ scale: 1.04 }}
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

      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={hideToast} />
    </>
  );
}
