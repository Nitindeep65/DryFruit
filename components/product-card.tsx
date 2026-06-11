"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Star, Check, MapPin, Zap, Award, Plus } from "lucide-react";
import { Product } from "@/lib/data";
import { useCart } from "@/lib/store";
import { ProductImagePlaceholder } from "./image-placeholder";

interface ProductCardProps {
  product: Product;
  showQuickView?: boolean;
  compact?: boolean;
}

export function ProductCard({ product, compact }: ProductCardProps) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding]     = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const variant     = product.variants[selectedVariantIdx] ?? product.variants[0];
  const pricePer100g = Math.round((variant.price / variant.weight) * 100);
  const discount     = variant.compareAtPrice
    ? Math.round((1 - variant.price / variant.compareAtPrice) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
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

  return (
    <Link href={`/product/${product.slug}`} className="group block h-full">
      <motion.div
        className="relative flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-earth/8 shadow-sm"
        whileHover={{ y: -4, boxShadow: "0 16px 40px -8px rgba(0,0,0,0.12)" }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {/* ── Image zone ── */}
        <div className="relative overflow-hidden bg-gradient-to-br from-cream to-muted/60"
          style={{ aspectRatio: compact ? "1/1" : "4/3" }}>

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
            <ProductImagePlaceholder category={product.category} />
          )}

          {/* Hover dim */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/8 transition-colors duration-300" />

          {/* Top badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {discount > 0 && (
              <span className="text-[10px] font-black text-white bg-terracotta px-2 py-0.5 rounded-full shadow-sm">
                -{discount}%
              </span>
            )}
            {product.isBestseller && (
              <span className="text-[10px] font-bold text-walnut bg-amber-300 px-2 py-0.5 rounded-full shadow-sm">
                🔥 Hot
              </span>
            )}
            {product.isNew && (
              <span className="text-[10px] font-bold text-white bg-sage px-2 py-0.5 rounded-full shadow-sm">
                New
              </span>
            )}
            {product.tags.some(t => ["seasonal", "rare", "limited", "exclusive", "limited-stock"].includes(t.toLowerCase())) && (
              <span className="text-[10px] font-bold text-white bg-orange-600 px-2 py-0.5 rounded-full shadow-sm">
                ⏳ Limited
              </span>
            )}
          </div>

          {/* Kashmir badge top right */}
          {product.origin?.toLowerCase().includes("kashmir") && (
            <div className="absolute top-2.5 right-10 z-10">
              <span className="text-[10px] font-bold text-white bg-emerald-600/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm">
                🏔 Kashmir
              </span>
            </div>
          )}

          {/* Wishlist */}
          <motion.button
            onClick={handleWishlist}
            className={`absolute top-2.5 right-2.5 z-10 h-7 w-7 rounded-full shadow-sm flex items-center justify-center transition-colors ${
              wishlisted ? "bg-red-500" : "bg-white/85 backdrop-blur-sm hover:bg-white"
            }`}
            whileTap={{ scale: 0.82 }}
            aria-label="Wishlist"
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-white text-white" : "text-walnut/50"}`} />
          </motion.button>

          {/* Quick add — slides up on hover */}
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-250">
            <motion.button
              onClick={handleAdd}
              className={`w-full flex items-center justify-center gap-2 text-xs font-bold py-2.5 rounded-xl shadow-lg ${
                isAdding ? "bg-sage text-white" : "bg-walnut/90 backdrop-blur-sm text-white hover:bg-walnut"
              } transition-colors`}
              whileTap={{ scale: 0.97 }}
            >
              <AnimatePresence mode="wait">
                {isAdding
                  ? <motion.span key="done" className="flex items-center gap-1.5" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <Check className="h-3.5 w-3.5" /> Added!
                    </motion.span>
                  : <motion.span key="add" className="flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart · ₹{variant.price}
                    </motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex flex-col flex-1 p-3.5 sm:p-4 gap-2">

          {/* Rating + FSSAI */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/70 rounded-full px-1.5 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-black text-amber-700">{product.rating}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
            </div>
            {product.certifications.includes("FSSAI") && (
              <span className="text-[10px] text-earth/60 font-semibold flex items-center gap-0.5">
                <Award className="h-3 w-3" /> FSSAI
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="font-black text-walnut text-sm leading-snug line-clamp-2 group-hover:text-terracotta transition-colors tracking-tight">
            {product.name}
          </h3>

          {/* Description — hidden on compact */}
          {!compact && (
            <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed -mt-0.5">
              {product.shortDescription}
            </p>
          )}

          {/* Origin + goal */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[10px] text-earth/70 font-medium bg-earth/6 border border-earth/12 px-2 py-0.5 rounded-full">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              {product.origin}
            </span>
            {product.goals[0] && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-terracotta bg-terracotta/8 border border-terracotta/15 px-2 py-0.5 rounded-full uppercase tracking-wide">
                <Zap className="h-2.5 w-2.5 shrink-0" />
                {product.goals[0].replace(/-/g, " ")}
              </span>
            )}
          </div>

          {/* Variant size selector — shown when > 1 variant */}
          {product.variants.length > 1 && (
            <div className="flex flex-wrap gap-1.5" onClick={e => e.preventDefault()}>
              {product.variants.map((v, i) => (
                <button
                  key={i}
                  onClick={e => { e.preventDefault(); e.stopPropagation(); setSelectedVariantIdx(i); }}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                    i === selectedVariantIdx
                      ? "bg-walnut text-white border-walnut"
                      : "bg-transparent text-walnut/60 border-earth/20 hover:border-walnut/40"
                  }`}
                >
                  {v.weight}{v.weightUnit}
                </button>
              ))}
            </div>
          )}

          {/* Price + Add — always at bottom */}
          <div className="mt-auto pt-2.5 border-t border-earth/8 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-walnut">₹{variant.price}</span>
                {variant.compareAtPrice && (
                  <span className="text-xs text-muted-foreground/60 line-through">₹{variant.compareAtPrice}</span>
                )}
              </div>
              <span className="text-[10px] text-earth/55 font-medium">₹{pricePer100g}/100g</span>
            </div>

            <motion.button
              onClick={handleAdd}
              aria-label={`Add ${product.name} to cart`}
              className={`shrink-0 flex items-center gap-1 text-[11px] font-bold px-3 py-2 rounded-xl shadow-sm transition-all ${
                isAdding
                  ? "bg-sage text-white"
                  : "bg-terracotta hover:bg-terracotta/90 text-white shadow-terracotta/20 hover:shadow-md hover:shadow-terracotta/25"
              }`}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.04 }}
            >
              <AnimatePresence mode="wait">
                {isAdding
                  ? <motion.span key="done" className="flex items-center gap-1" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <Check className="h-3.5 w-3.5" />
                    </motion.span>
                  : <motion.span key="add" className="flex items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Plus className="h-3 w-3" /> Add
                    </motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
