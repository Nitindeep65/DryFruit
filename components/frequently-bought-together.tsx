"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus } from "lucide-react";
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
}

interface FrequentlyBoughtTogetherProps {
  currentProductSlug: string;
  currentProductName: string;
}

export function FrequentlyBoughtTogether({
  currentProductSlug,
  currentProductName,
}: FrequentlyBoughtTogetherProps) {
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set());
  const { addItem } = useCart();

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const response = await fetch(
          `/api/recommendations?type=frequently_bought_together&productSlug=${currentProductSlug}&limit=3`
        );
        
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
  }, [currentProductSlug]);

  const toggleProduct = (productId: number) => {
    setSelectedProducts((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const addSelectedToCart = () => {
    let addedCount = 0;
    
    selectedProducts.forEach((productId) => {
      const product = recommendations.find((p) => p.id === productId);
      if (product) {
        // Convert to Product and ProductVariant format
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
        addedCount++;
      }
    });

    if (addedCount > 0) {
      toast.success(`Added ${addedCount} item${addedCount > 1 ? "s" : ""} to cart`);
      setSelectedProducts(new Set());
    }
  };

  const calculateTotal = () => {
    return recommendations
      .filter((p) => selectedProducts.has(p.id))
      .reduce((sum, p) => sum + p.price, 0);
  };

  const calculateSavings = () => {
    return recommendations
      .filter((p) => selectedProducts.has(p.id))
      .reduce((sum, p) => {
        if (p.compare_at_price) {
          return sum + (p.compare_at_price - p.price);
        }
        return sum;
      }, 0);
  };

  if (loading) {
    return (
      <div className="py-8">
        <div className="h-8 w-64 bg-gray-200 animate-pulse rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-gray-200 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-gradient-to-b from-white to-cream">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Badge className="bg-terracotta/10 text-terracotta border-terracotta/20 mb-3">
            Recommended for you
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-walnut mb-2">
            Frequently Bought Together
          </h2>
          <p className="text-muted-foreground">
            Complete your order with these popular combinations
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {recommendations.map((product) => {
            const isSelected = selectedProducts.has(product.id);
            const discount = product.compare_at_price
              ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
              : 0;

            return (
              <Card
                key={product.id}
                className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                  isSelected ? "ring-2 ring-terracotta bg-terracotta/5" : ""
                }`}
                onClick={() => toggleProduct(product.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <div className="flex-shrink-0 mt-1">
                    <div
                      className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-terracotta border-terracotta"
                          : "border-gray-300 hover:border-terracotta"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="h-3 w-3 text-white"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Product Image */}
                  <Link
                    href={`/product/${product.slug}`}
                    className="flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={product.images[0] || "/placeholder.jpg"}
                        alt={product.name}
                        fill
                        unoptimized={product.images[0]?.startsWith("/uploads/")}
                        className="object-cover hover:scale-110 transition-transform"
                      />
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="hover:text-terracotta transition-colors"
                    >
                      <h3 className="font-semibold text-sm text-walnut mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-muted-foreground mb-2">
                      {product.weight}{product.weight_unit} · {product.grade}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-terracotta">
                        ₹{(product.price / 100).toFixed(0)}
                      </span>
                      {product.compare_at_price && (
                        <>
                          <span className="text-xs text-muted-foreground line-through">
                            ₹{(product.compare_at_price / 100).toFixed(0)}
                          </span>
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                            {discount}% off
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Add to Cart Section */}
        {selectedProducts.size > 0 && (
          <Card className="p-6 bg-gradient-to-r from-terracotta/5 to-gold/5 border-terracotta/20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  {selectedProducts.size} item{selectedProducts.size > 1 ? "s" : ""} selected
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-terracotta">
                    ₹{(calculateTotal() / 100).toFixed(0)}
                  </span>
                  {calculateSavings() > 0 && (
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      Save ₹{(calculateSavings() / 100).toFixed(0)}
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                size="lg"
                className="bg-terracotta hover:bg-terracotta/90 text-white gap-2"
                onClick={addSelectedToCart}
              >
                <ShoppingCart className="h-5 w-5" />
                Add {selectedProducts.size > 1 ? "All" : ""} to Cart
              </Button>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}
