"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star, Eye, Check, MapPin, Zap } from "lucide-react";
import { Product } from "@/lib/data";
import { useCart } from "@/lib/store";
import { ProductImagePlaceholder } from "./image-placeholder";
import { Toast, useToast } from "./toast";

interface ProductCardProps {
  product: Product;
  showQuickView?: boolean;
  /** compact is kept for API compatibility but no longer changes layout */
  compact?: boolean;
}

export function ProductCard({ product, showQuickView = true }: ProductCardProps) {
  const { addItem } = useCart();
  const { toast, showToast, hideToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  const defaultVariant = product.variants[0];
  const pricePer100g = Math.round((defaultVariant.price / defaultVariant.weight) * 100);
  const discount = defaultVariant.compareAtPrice
    ? Math.round((1 - defaultVariant.price / defaultVariant.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    addItem(product, defaultVariant, 1);
    showToast(`${product.name} added to cart!`);
    setTimeout(() => setIsAdding(false), 600);
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      >
      <Link
        href={`/product/${product.slug}`}
        className="group relative flex flex-col rounded-2xl overflow-hidden bg-white border border-earth/10 shadow-sm hover:shadow-xl transition-all duration-300"
      >
        {/* ── Image ─────────────────────────────────────────────────────── */}
        <div className="relative aspect-square overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <ProductImagePlaceholder category={product.category} />
          )}

          {/* Top-left badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {product.origin?.toLowerCase().includes("kashmir") && (
              <motion.span 
                className="text-[10px] font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 px-2 py-0.5 rounded-full shadow-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                🏔️ Kashmir
              </motion.span>
            )}
            {product.isBestseller && (
              <motion.span 
                className="text-[10px] font-bold text-walnut bg-gradient-to-r from-gold to-amber-400 px-2 py-0.5 rounded-full shadow-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                🔥 Bestseller
              </motion.span>
            )}
            {product.isNew && (
              <motion.span 
                className="text-[10px] font-bold text-white bg-sage px-2 py-0.5 rounded-full shadow-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                ✨ New
              </motion.span>
            )}
            {discount > 0 && (
              <motion.span 
                className="text-[10px] font-bold text-white bg-terracotta px-2 py-0.5 rounded-full shadow-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                -{discount}% OFF
              </motion.span>
            )}
          </div>

          {/* Top-right actions — slide in on hover */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
            <motion.button
              aria-label="Add to wishlist"
              onClick={(e) => e.preventDefault()}
              className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 hover:scale-110"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart className="h-3.5 w-3.5 text-walnut" />
            </motion.button>
            {showQuickView && (
              <motion.span
                aria-label="Quick view"
                className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 delay-75 hover:scale-110"
                whileHover={{ scale: 1.15 }}
              >
                <Eye className="h-3.5 w-3.5 text-walnut" />
              </motion.span>
            )}
          </div>

          {/* Quick-add overlay — slides up on hover */}
          <motion.div 
            className="absolute inset-x-0 bottom-0 p-2.5 z-10"
            initial={{ y: "100%", opacity: 0 }}
            whileHover={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
          >
            <motion.button
              onClick={handleAddToCart}
              className="w-full flex items-center justify-center gap-2 bg-walnut/90 backdrop-blur-sm text-white text-xs font-semibold py-2.5 rounded-xl hover:bg-walnut transition-colors shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isAdding ? (
                <><Check className="h-3.5 w-3.5 text-sage" /> Added!</>
              ) : (
                <><ShoppingBag className="h-3.5 w-3.5" /> Quick Add – ₹{defaultVariant.price}</>
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* ── Content ───────────────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-3 sm:p-4">
          {/* Rating + weight */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-bold text-amber-700">{product.rating}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-medium">
              {defaultVariant.weight}{defaultVariant.weightUnit}
            </span>
          </div>

          {/* Name */}
          <h3 className="font-bold text-walnut text-sm sm:text-base leading-snug line-clamp-1 mb-1 group-hover:text-terracotta transition-colors">
            {product.name}
          </h3>

          {/* Short description */}
          <p className="text-xs text-muted-foreground line-clamp-1 mb-2 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Origin */}
          <div className="flex items-center gap-1 mb-2">
            <span className="flex items-center gap-1 text-[11px] text-earth font-medium bg-earth/8 px-2 py-0.5 rounded-full">
              <MapPin className="h-2.5 w-2.5" />
              {product.origin}
            </span>
          </div>

          {/* Health goal tags */}
          {product.goals.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {product.goals.slice(0, 2).map((goal) => (
                <span
                  key={goal}
                  className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold text-terracotta bg-terracotta/8 border border-terracotta/20 px-2 py-0.5 rounded-full"
                >
                  {goal.replace(/-/g, " ")}
                </span>
              ))}
              {product.goals.length > 2 && (
                <span className="text-[9px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                  +{product.goals.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Price + CTA */}
          <div className="mt-auto flex items-end justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base sm:text-lg font-black text-walnut">₹{defaultVariant.price}</span>
                {defaultVariant.compareAtPrice && (
                  <span className="text-xs text-muted-foreground line-through">
                    ₹{defaultVariant.compareAtPrice}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-earth font-medium">₹{pricePer100g}/100g</span>
            </div>

            <button
              onClick={handleAddToCart}
              aria-label={`Add ${product.name} to cart`}
              className="shrink-0 flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-terracotta hover:bg-terracotta/90 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              {isAdding ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <ShoppingBag className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </Link>
      </motion.div>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </>
  );
}
