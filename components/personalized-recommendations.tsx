"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ArrowRight, ShoppingCart, Star, Sparkles, Heart, RotateCcw } from "lucide-react";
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
    <section className="py-12 sm:py-16 bg-gradient-to-b from-white to-cream">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <Badge className="bg-terracotta/10 text-terracotta border-terracotta/20 mb-3 gap-1">
              <Icon className="h-3.5 w-3.5" />
              {type === "trending" ? "Popular" : "For You"}
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut mb-2">
              {displayTitle}
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/shop">
            <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/50 group">
              View All
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.map((product, index) => {
            const discount = product.compare_at_price
              ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
              : 0;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300">
                  {/* Product Image */}
                  <Link href={`/product/${product.slug}`}>
                    <div className="relative aspect-square overflow-hidden bg-gray-100">
                      <Image
                        src={product.images[0] || "/placeholder.jpg"}
                        alt={product.name}
                        fill
                        unoptimized={product.images[0]?.startsWith("/uploads/")}
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {discount > 0 && (
                        <Badge className="absolute top-3 right-3 bg-terracotta text-white border-0">
                          {discount}% OFF
                        </Badge>
                      )}
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="p-4">
                    <Link href={`/product/${product.slug}`}>
                      <h3 className="font-semibold text-walnut mb-1 line-clamp-2 hover:text-terracotta transition-colors">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Rating */}
                    {product.rating > 0 && (
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-medium">{product.rating}</span>
                      </div>
                    )}

                    {/* Weight & Grade */}
                    <p className="text-xs text-muted-foreground mb-3">
                      {product.weight}{product.weight_unit} · {product.grade}
                    </p>

                    {/* Reason (if available) */}
                    {product.reason && (
                      <p className="text-xs text-terracotta bg-terracotta/10 px-2 py-1 rounded mb-3">
                        {product.reason}
                      </p>
                    )}

                    {/* Price */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg font-bold text-terracotta">
                        ₹{(product.price / 100).toFixed(0)}
                      </span>
                      {product.compare_at_price && (
                        <span className="text-sm text-muted-foreground line-through">
                          ₹{(product.compare_at_price / 100).toFixed(0)}
                        </span>
                      )}
                    </div>

                    {/* Add to Cart Button */}
                    <Button
                      className="w-full bg-terracotta hover:bg-terracotta/90 text-white gap-2"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Cart
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
