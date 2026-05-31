"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star, Check, MapPin, Zap, Award } from "lucide-react";
import { Product } from "@/lib/data";
import { useCart } from "@/lib/store";
import { ProductImagePlaceholder } from "./image-placeholder";

interface ProductCardProps {
  product: Product;
  showQuickView?: boolean;
  compact?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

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
    setTimeout(() => setIsAdding(false), 1800);
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        href={`/product/${product.slug}`}
        className="group relative flex flex-col rounded-3xl overflow-hidden bg-white border border-earth/10 shadow-sm hover:shadow-2xl hover:shadow-earth/10 hover:border-earth/20 transition-all duration-300"
      >
        {/* ── Image ─────────────────────────────────────────────────────── */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-cream to-muted/60">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-106 transition-transform duration-600"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <ProductImagePlaceholder category={product.category} />
          )}

          {/* Gradient overlay at bottom for text legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Top-left badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.origin?.toLowerCase().includes("kashmir") && (
              <span className="text-[10px] font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 px-2.5 py-1 rounded-full shadow-md backdrop-blur-sm">
                🏔️ Kashmir
              </span>
            )}
            {product.isBestseller && (
              <span className="text-[10px] font-bold text-walnut bg-gradient-to-r from-gold to-amber-400 px-2.5 py-1 rounded-full shadow-md">
                🔥 Bestseller
              </span>
            )}
            {product.isNew && (
              <span className="text-[10px] font-bold text-white bg-sage px-2.5 py-1 rounded-full shadow-md">
                ✨ New
              </span>
            )}
            {discount > 0 && (
              <span className="text-[10px] font-bold text-white bg-terracotta px-2.5 py-1 rounded-full shadow-md">
                -{discount}% OFF
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            aria-label="Add to wishlist"
            onClick={(e) => { e.preventDefault(); setWishlisted(v => !v); }}
            className={`absolute top-3 right-3 z-10 h-8 w-8 rounded-full shadow-md flex items-center justify-center transition-all duration-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 ${
              wishlisted ? "bg-red-500 text-white" : "bg-white/90 backdrop-blur-sm text-walnut hover:bg-red-50 hover:text-red-500"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-white" : ""}`} />
          </button>

          {/* Quick-add overlay — slides up on hover */}
          <div className="absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={handleAddToCart}
              className={`w-full flex items-center justify-center gap-2 text-xs font-bold py-2.5 rounded-2xl shadow-lg transition-all duration-200 ${
                isAdding
                  ? "bg-sage text-white"
                  : "bg-walnut/95 backdrop-blur-sm text-white hover:bg-walnut"
              }`}
            >
              {isAdding ? (
                <><Check className="h-3.5 w-3.5" /> Added to cart!</>
              ) : (
                <><ShoppingBag className="h-3.5 w-3.5" /> Add to Cart · ₹{defaultVariant.price}</>
              )}
            </button>
          </div>
        </div>

        {/* ── Content ───────────────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-4">

          {/* Rating row */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/80 rounded-full px-2 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-black text-amber-700">{product.rating}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
            </div>
            {product.certifications.includes("FSSAI") && (
              <div className="flex items-center gap-1 text-[10px] text-earth/70 font-medium">
                <Award className="h-3 w-3" />
                <span>FSSAI</span>
              </div>
            )}
          </div>

          {/* Name */}
          <h3 className="font-extrabold text-walnut text-sm sm:text-[15px] leading-snug line-clamp-2 mb-1.5 group-hover:text-terracotta transition-colors duration-200">
            {product.name}
          </h3>

          {/* Short description */}
          <p className="text-[11px] text-muted-foreground line-clamp-1 mb-2.5 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Origin + top goal */}
          <div className="flex items-center gap-1.5 mb-3 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] text-earth font-semibold bg-earth/8 border border-earth/12 px-2 py-0.5 rounded-full">
              <MapPin className="h-2.5 w-2.5" />
              {product.origin}
            </span>
            {product.goals[0] && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-terracotta bg-terracotta/8 border border-terracotta/15 px-2 py-0.5 rounded-full uppercase tracking-wide">
                <Zap className="h-2.5 w-2.5" />
                {product.goals[0].replace(/-/g, " ")}
              </span>
            )}
          </div>

          {/* Price + CTA */}
          <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-earth/8">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-black text-walnut">₹{defaultVariant.price}</span>
                {defaultVariant.compareAtPrice && (
                  <span className="text-xs text-muted-foreground line-through">
                    ₹{defaultVariant.compareAtPrice}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-earth/60 font-medium">₹{pricePer100g}/100g</span>
            </div>

            <button
              onClick={handleAddToCart}
              aria-label={`Add ${product.name} to cart`}
              className={`shrink-0 flex items-center justify-center h-9 w-9 rounded-2xl shadow-md transition-all duration-200 hover:scale-105 ${
                isAdding
                  ? "bg-sage text-white shadow-sage/25"
                  : "bg-terracotta hover:bg-terracotta/90 text-white shadow-terracotta/25 hover:shadow-terracotta/40"
              }`}
            >
              {isAdding ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingBag className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
