"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Check, Star, MapPin } from "lucide-react";
import { useCart } from "@/lib/store";
import { Toast, useToast } from "@/components/toast";
import { ProductImagePlaceholder } from "@/components/image-placeholder";
import type { Product } from "@/lib/data";

export function ProductRow({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { toast, showToast, hideToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const variant = product.variants[0];
  const discount = variant.compareAtPrice
    ? Math.round((1 - variant.price / variant.compareAtPrice) * 100)
    : 0;
  const pricePer100g = Math.round((variant.price / variant.weight) * 100);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    addItem(product, variant, 1);
    showToast(`${product.name} added to cart!`);
    setTimeout(() => setAdding(false), 600);
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -2, boxShadow: "0 10px 40px -10px rgba(0,0,0,0.1)" }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      >
      <Link
        href={`/product/${product.slug}`}
        className="group flex gap-4 sm:gap-6 bg-white rounded-2xl border border-earth/10 shadow-sm overflow-hidden p-3 sm:p-4"
      >
        {/* Image */}
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden shrink-0">
          <motion.div 
            className="w-full h-full relative"
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.4 }}
          >
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100px, 150px"
              />
            ) : (
              <ProductImagePlaceholder category={product.category} />
            )}
          </motion.div>
          {discount > 0 && (
            <motion.span 
              className="absolute top-1.5 left-1.5 bg-terracotta text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              -{discount}%
            </motion.span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div>
            {/* Badges row */}
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {product.origin?.toLowerCase().includes("kashmir") && (
                <motion.span 
                  className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  🏔️ Kashmir
                </motion.span>
              )}
              {product.isBestseller && (
                <motion.span 
                  className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  🔥 Bestseller
                </motion.span>
              )}
              {product.isNew && (
                <motion.span 
                  className="text-[10px] font-bold text-sage bg-sage/10 border border-sage/30 px-2 py-0.5 rounded-full"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  ✨ New
                </motion.span>
              )}
              {product.tags.some(t => ["seasonal", "rare", "limited", "exclusive", "limited-stock"].includes(t.toLowerCase())) && (
                <motion.span 
                  className="text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  ⏳ Limited Stock
                </motion.span>
              )}
            </div>

            <h3 className="font-bold text-walnut text-sm sm:text-base group-hover:text-terracotta transition-colors line-clamp-1 mb-0.5">
              {product.name}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1 mb-2">
              {product.shortDescription}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-bold text-amber-700">{product.rating}</span>
                <span className="text-[10px] text-muted-foreground">({product.reviewCount})</span>
              </div>
              <span className="flex items-center gap-1 text-[11px] text-earth font-medium">
                <MapPin className="h-3 w-3" />{product.origin}
              </span>
              {product.certifications.includes("FSSAI") && (
                <span className="text-[10px] text-muted-foreground">✓ FSSAI</span>
              )}
            </div>
          </div>

          {/* Price + CTA */}
          <div className="flex items-end justify-between mt-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg sm:text-xl font-black text-walnut">₹{variant.price}</span>
                {variant.compareAtPrice && (
                  <span className="text-xs text-muted-foreground line-through">₹{variant.compareAtPrice}</span>
                )}
              </div>
              <span className="text-[11px] text-earth font-medium">₹{pricePer100g}/100g</span>
            </div>
            <motion.button
              onClick={handleAdd}
              className="flex items-center gap-1.5 bg-terracotta hover:bg-terracotta/90 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {adding ? <Check className="h-4 w-4" /> : <><ShoppingBag className="h-3.5 w-3.5" /> Add</>}
            </motion.button>
          </div>
        </div>
      </Link>
      </motion.div>

      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={hideToast} />
    </>
  );
}
