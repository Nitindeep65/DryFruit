"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ArrowRight, ShoppingCart, Star, Sparkles, Heart, RotateCcw, Plus, Check } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/store";
import { toast } from "sonner";

interface Product {
  id: number;
  name: string;
  slug: string;
  images: string[];
  price: number;
  compare_at_price?: number;
  weight: number;
  weight_unit: string;
  grade: string;
  rating: number;
  short_description?: string;
  reason?: string; // Why recommended
}

type RecommendationType = "personalized" | "trending" | "reorder" | "favorites";

function RecommendationCard({
  product,
  onAddToCart,
}: {
  product: Product;
  onAddToCart: (product: Product) => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 1800);
  };

  return (
    <motion.div
      className="relative flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-earth/8 shadow-sm group cursor-pointer"
      whileHover={{ y: -5, boxShadow: "0 16px 40px -8px rgba(0,0,0,0.12)" }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {/* Image Zone */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-cream to-muted/60">
        <Link href={`/product/${product.slug}`}>
          <Image
            src={product.images[0] || "/placeholder.jpg"}
            alt={product.name}
            fill
            unoptimized={product.images[0]?.startsWith("/uploads/")}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </Link>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/8 transition-colors duration-300 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {discount > 0 && (
            <span className="text-[10px] font-black text-white bg-terracotta px-2 py-0.5 rounded-full shadow-sm">
              -{discount}% OFF
            </span>
          )}
          {product.rating >= 4.8 && (
            <span className="text-[10px] font-bold text-walnut bg-amber-300 px-2 py-0.5 rounded-full shadow-sm">
              🔥 Trending
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setWishlisted(!wishlisted);
          }}
          className={`absolute top-2.5 right-2.5 z-10 h-7 w-7 rounded-full shadow-sm flex items-center justify-center transition-colors ${
            wishlisted ? "bg-red-500 text-white" : "bg-white/85 backdrop-blur-sm hover:bg-white text-walnut/50"
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-white text-white" : "text-walnut/50"}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Rating + Grade */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {product.rating > 0 && (
              <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200/70 rounded-full px-2 py-0.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-black text-amber-700">{product.rating}</span>
              </div>
            )}
          </div>
          <span className="text-[10px] font-bold text-earth/50 uppercase">
            {product.grade}
          </span>
        </div>

        {/* Name */}
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-black text-walnut text-sm leading-snug line-clamp-2 hover:text-terracotta transition-colors tracking-tight">
            {product.name}
          </h3>
        </Link>

        {/* Description */}
        {product.short_description && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed -mt-0.5">
            {product.short_description}
          </p>
        )}

        {/* Reason / Why Recommended */}
        {product.reason && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-terracotta bg-terracotta/8 border border-terracotta/15 px-2.5 py-0.5 rounded-full uppercase tracking-wide w-fit">
            <Sparkles className="h-2.5 w-2.5" />
            {product.reason}
          </span>
        )}

        {/* Weight info */}
        <p className="text-[10px] text-earth/60 font-semibold mt-1">
          Pack size: {product.weight}{product.weight_unit}
        </p>

        {/* Divider & Price/Button */}
        <div className="mt-auto pt-2.5 border-t border-earth/8 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-black text-walnut">₹{(product.price / 100).toFixed(0)}</span>
              {product.compare_at_price && (
                <span className="text-xs text-muted-foreground/60 line-through">₹{(product.compare_at_price / 100).toFixed(0)}</span>
              )}
            </div>
            <span className="text-[9px] text-earth/50 font-medium">₹{Math.round((product.price / 100 / product.weight) * 100)}/100g</span>
          </div>

          <button
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={`shrink-0 flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl shadow-sm transition-all cursor-pointer ${
              isAdding
                ? "bg-sage text-white"
                : "bg-terracotta hover:bg-terracotta/90 text-white shadow-terracotta/20 hover:shadow-md"
            }`}
          >
            <AnimatePresence mode="wait">
              {isAdding ? (
                <motion.span key="done" className="flex items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added!</span>
                </motion.span>
              ) : (
                <motion.span key="add" className="flex items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Plus className="h-3 w-3" />
                  <span>Add</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

interface PersonalizedRecommendationsProps {
  type?: RecommendationType;
  title?: string;
  subtitle?: string;
  limit?: number;
}

export function PersonalizedRecommendations({
  type = "personalized",
  title,
  subtitle,
  limit = 4,
}: PersonalizedRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addItem } = useCart();

  // Default titles based on type
  const defaultTitles = {
    personalized: "Picked Just for You",
    trending: "Trending This Week",
    reorder: "Reorder Quickly",
    favorites: "Your Favorites",
  };

  const defaultSubtitles = {
    personalized: "Based on your browsing history and preferences",
    trending: "Most popular products right now",
    reorder: "Products you've ordered before",
    favorites: "Products you love",
  };

  const icons = {
    personalized: Sparkles,
    trending: Star,
    reorder: RotateCcw,
    favorites: Heart,
  };

  const Icon = icons[type];
  const displayTitle = title || defaultTitles[type];
  const displaySubtitle = subtitle || defaultSubtitles[type];

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        // For user-specific recommendations, require auth
        if ((type === "personalized" || type === "reorder" || type === "favorites") && !user?.uid) {
          setLoading(false);
          return;
        }

        const params = new URLSearchParams({
          type,
          limit: limit.toString(),
        });

        if (user?.uid) {
          params.append("userId", user.uid);
        }

        const response = await fetch(`/api/recommendations?${params}`);
        
        if (response.ok) {
          const data = await response.json();
          setRecommendations(data.recommendations);
        }
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, [type, user?.uid, limit]);

  const handleAddToCart = (product: Product) => {
    // Get first variant as default
    const variant = {
      id: product.id.toString(),
      weight: product.weight,
      weightUnit: product.weight_unit,
      grade: product.grade as any,
      price: product.price / 100, // Convert from paise to rupees
      compareAtPrice: product.compare_at_price ? product.compare_at_price / 100 : undefined,
      sku: `SKU-${product.id}`,
      inStock: true,
    };

    const productData: any = {
      id: product.id.toString(),
      name: product.name,
      slug: product.slug,
      images: product.images,
      shortDescription: product.short_description || "",
      description: product.short_description || "",
      category: "nuts" as any,
      goals: [] as any,
      variants: [variant],
      nutritionFacts: {
        servingSize: "30g",
        calories: 0,
        protein: 0,
        fats: 0,
        carbs: 0,
        fiber: 0,
      },
      ingredients: [],
      allergens: [],
      origin: "",
      certifications: [],
      rating: product.rating || 0,
      reviewCount: 0,
      tags: [],
    };

    addItem(productData, variant, 1);
    toast.success(`${product.name} added to cart`);
  };

  // Don't show if not logged in for user-specific types
  if ((type === "personalized" || type === "reorder" || type === "favorites") && !user) {
    return null;
  }

  if (loading) {
    return (
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-64 bg-gray-200 animate-pulse rounded mb-4" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-24 relative overflow-hidden bg-gradient-to-b from-white via-[#FAF8F5] to-[#F5F0E8]">
      {/* Decorative background orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          className="absolute top-1/4 -right-24 w-80 h-80 rounded-full bg-terracotta/3 blur-[80px]"
          animate={{ scale: [1, 1.15, 1], y: [0, 15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-1/4 -left-24 w-80 h-80 rounded-full bg-gold/4 blur-[80px]"
          animate={{ scale: [1.15, 1, 1.15], y: [0, -15, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <Badge className="bg-terracotta/8 text-terracotta border-terracotta/15 mb-3 gap-1 rounded-full px-3 py-1">
              <Icon className="h-3.5 w-3.5" />
              {type === "trending" ? "Popular" : "For You"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-walnut tracking-tight mb-2">
              {displayTitle}
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/shop">
            <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/50 h-11 px-6 font-bold text-walnut gap-2 rounded-2xl group transition-all">
              View All
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <RecommendationCard
                product={product}
                onAddToCart={handleAddToCart}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
