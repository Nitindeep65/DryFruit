"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, ShoppingBag, Check, MapPin, Zap } from "lucide-react";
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

  const variant = product.variants[0];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    addItem(product, variant, 1);
    showToast(`${product.name} added to cart!`);
    setTimeout(() => setIsAdding(false), 600);
  };

  // Pick a highlight stat per product goal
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
      <Link
        href={`/product/${product.slug}`}
        className="group relative flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-earth/10 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
      >
        {/* Image area */}
        <div className={`relative aspect-[4/3] bg-gradient-to-br ${gradient} overflow-hidden`}>
          {/* Rank badge */}
          <div className={`absolute top-3 left-3 z-10 h-8 w-8 rounded-full ${rankColor} flex items-center justify-center text-sm font-black shadow-md`}>
            #{rank}
          </div>

          {/* Discount badge */}
          {discount > 0 && (
            <div className="absolute top-3 right-3 z-10 bg-terracotta text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
              -{discount}%
            </div>
          )}

          {/* Emoji */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-7xl sm:text-8xl drop-shadow-md group-hover:scale-110 transition-transform duration-500">
              {emoji}
            </span>
          </div>

          {/* Decorative circles */}
          <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-white/20" />
          <div className="absolute bottom-6 left-6 w-10 h-10 rounded-full bg-white/15" />

          {/* Quick add — slides up on hover */}
          <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
            <button
              onClick={handleAddToCart}
              className="w-full flex items-center justify-center gap-2 bg-walnut/90 backdrop-blur-sm text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-walnut transition-colors shadow-lg"
            >
              {isAdding ? (
                <>
                  <Check className="h-4 w-4 text-sage" />
                  Added to cart!
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Quick Add – ₹{variant.price}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-4 sm:p-5">
          {/* Rating row */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-amber-700">{product.rating}</span>
              </div>
              <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
            </div>
            {product.origin?.toLowerCase().includes("kashmir") && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                🏔️ Kashmir
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="font-bold text-walnut text-base sm:text-lg leading-snug mb-1 group-hover:text-terracotta transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Short description */}
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Highlight stat */}
          <div className="flex items-center gap-1.5 mb-3 py-2 px-3 bg-terracotta/5 border border-terracotta/15 rounded-xl">
            <Zap className="h-3.5 w-3.5 text-terracotta shrink-0" />
            <span className="text-xs font-semibold text-terracotta">{highlight}</span>
          </div>

          {/* Origin + cert */}
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center gap-1 text-[11px] text-earth font-medium bg-earth/8 px-2 py-0.5 rounded-full">
              <MapPin className="h-3 w-3" />
              {product.origin}
            </span>
            {product.certifications.includes("FSSAI") && (
              <span className="text-[11px] text-muted-foreground">✓ FSSAI</span>
            )}
          </div>

          {/* Price + CTA */}
          <div className="mt-auto flex items-end justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-walnut">₹{variant.price}</span>
                {variant.compareAtPrice && (
                  <span className="text-sm text-muted-foreground line-through">₹{variant.compareAtPrice}</span>
                )}
              </div>
              <span className="text-[11px] text-earth font-medium">₹{pricePer100g}/100g</span>
            </div>

            <button
              onClick={handleAddToCart}
              className="flex items-center gap-1.5 bg-terracotta hover:bg-terracotta/90 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 shrink-0"
            >
              {isAdding ? (
                <Check className="h-4 w-4" />
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Add
                </>
              )}
            </button>
          </div>
        </div>
      </Link>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </>
  );
}
