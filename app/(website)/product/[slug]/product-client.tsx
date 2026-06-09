"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/product-card";
import { useCart, useProductStore } from "@/lib/store";
import { ProductImagePlaceholder } from "@/components/image-placeholder";
import { Toast, useToast } from "@/components/toast";
import { FrequentlyBoughtTogether } from "@/components/frequently-bought-together";
import { useTracking } from "@/lib/use-tracking";
import {
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  Star,
  Check,
  MapPin,
  Award,
  Leaf,
  Zap,
  Minus,
  Plus,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

interface Props {
  product: Product;
}

export default function ProductPageClient({ product }: Props) {
  const { addItem } = useCart();
  const { toast, showToast, hideToast } = useToast();
  const { trackView, trackAddToCart } = useTracking();

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Track product view
  useEffect(() => {
    if (product) {
      trackView(product.slug, {
        category: product.category,
        name: product.name,
        price: selectedVariant?.price,
      });
    }
  }, [product?.slug]);

  if (!product || !selectedVariant) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="text-6xl mb-4 block">🔍</span>
          <h1 className="text-3xl font-bold text-walnut mb-4">Product Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The product you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/shop">
            <Button size="lg" className="bg-terracotta hover:bg-terracotta/90">
              Browse Products
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const storeProducts = useProductStore((state) => state.products);
  const relatedProducts = storeProducts.filter(p => product.pairsWith?.includes(p.id));
  const pricePer100g = Math.round(
    (selectedVariant.price / selectedVariant.weight) * 100
  );
  const discount = selectedVariant.compareAtPrice
    ? Math.round(
        (1 - selectedVariant.price / selectedVariant.compareAtPrice) * 100
      )
    : 0;

  const handleAddToCart = () => {
    setIsAdding(true);
    addItem(product, selectedVariant, quantity);
    
    // Track add to cart event
    trackAddToCart(
      product.slug,
      selectedVariant.id,
      quantity,
      {
        category: product.category,
        name: product.name,
        price: selectedVariant.price,
        variant: `${selectedVariant.weight}${selectedVariant.weightUnit}`,
      }
    );
    
    setTimeout(() => setIsAdding(false), 1800);
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-muted-foreground mb-8"
        >
          <Link href="/" className="hover:text-terracotta transition-colors">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/shop" className="hover:text-terracotta transition-colors">
            Shop
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href={`/shop?category=${product.category}`}
            className="hover:text-terracotta transition-colors capitalize"
          >
            {product.category.replace("-", " ")}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-walnut font-medium truncate max-w-[200px]">
            {product.name}
          </span>
        </motion.nav>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-muted to-muted/50 shadow-xl">
              <ProductImagePlaceholder category={product.category} />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.origin?.toLowerCase().includes("kashmir") && (
                  <Badge className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg">
                    🏔️ From Kashmir
                  </Badge>
                )}
                {discount > 0 && (
                  <Badge className="bg-terracotta text-white shadow-lg">
                    -{discount}% OFF
                  </Badge>
                )}
                {product.isNew && (
                  <Badge className="bg-sage text-white shadow-lg">
                    ✨ New Arrival
                  </Badge>
                )}
              </div>

              {/* Wishlist */}
              <button
                aria-label="Add to wishlist"
                className="absolute top-4 right-4 h-12 w-12 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
              >
                <Heart className="h-5 w-5 text-walnut" />
              </button>
            </div>

            {/* Certifications Bar */}
            <div className="flex flex-wrap gap-3 justify-center">
              {product.certifications.map((cert) => (
                <div
                  key={cert}
                  className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full"
                >
                  <Award className="h-4 w-4 text-earth" />
                  <span className="text-sm font-medium text-walnut">{cert}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {product.isNew && (
                  <Badge className="bg-sage text-white">New</Badge>
                )}
                {product.isBestseller && (
                  <Badge className="bg-gold text-walnut">Bestseller</Badge>
                )}
                <Badge variant="outline">{product.origin}</Badge>
              </div>
              <h1 className="text-3xl font-bold text-walnut mb-2">
                {product.name}
              </h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-gold text-gold" />
                  <span className="font-medium">{product.rating}</span>
                  <span className="text-muted-foreground">
                    ({product.reviewCount} reviews)
                  </span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <span className="text-muted-foreground">
                  {product.certifications.join(", ")} Certified
                </span>
              </div>
            </div>

            <p className="text-muted-foreground">{product.description}</p>

            {/* Variant Selection */}
            <div>
              <label className="font-medium text-walnut mb-3 block">
                Select Size
              </label>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      selectedVariant.id === variant.id
                        ? "border-terracotta bg-terracotta/10 text-terracotta"
                        : "border-border hover:border-terracotta/50"
                    }`}
                  >
                    <span className="font-medium">
                      {variant.weight}
                      {variant.weightUnit}
                    </span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {variant.grade}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="p-4 bg-muted rounded-xl">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-walnut">
                  ₹{selectedVariant.price}
                </span>
                {selectedVariant.compareAtPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ₹{selectedVariant.compareAtPrice}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                ₹{pricePer100g} per 100g • In Stock
              </p>
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-3">
              {/* Quantity row */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-walnut/70 w-16 shrink-0">Quantity</span>
                <div className="flex items-center border-2 border-earth/20 rounded-xl overflow-hidden">
                  <button
                    aria-label="Decrease quantity"
                    className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors text-walnut font-bold text-lg disabled:opacity-40"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-walnut text-base">
                    {quantity}
                  </span>
                  <button
                    aria-label="Increase quantity"
                    className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors text-walnut font-bold text-lg"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">
                  = <span className="font-bold text-walnut">₹{(selectedVariant.price * quantity).toLocaleString()}</span>
                </span>
              </div>

              {/* Add to Cart button */}
              <Button
                size="lg"
                className={`w-full h-14 text-base font-bold rounded-2xl gap-3 transition-all duration-300 shadow-lg ${
                  isAdding
                    ? "bg-sage hover:bg-sage text-white shadow-sage/25"
                    : "bg-terracotta hover:bg-terracotta/90 text-white shadow-terracotta/25 hover:shadow-terracotta/40 hover:scale-[1.01]"
                }`}
                onClick={handleAddToCart}
                disabled={isAdding}
              >
                {isAdding ? (
                  <>
                    <Check className="h-5 w-5" />
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" />
                    Add to Cart · ₹{(selectedVariant.price * quantity).toLocaleString()}
                  </>
                )}
              </Button>

              {/* Secondary actions */}
              <div className="flex gap-2">
                <Button size="lg" variant="outline" className="flex-1 h-11 rounded-xl border-earth/20 gap-2 text-sm font-medium" aria-label="Add to wishlist">
                  <Heart className="h-4 w-4" /> Wishlist
                </Button>
                <Button size="lg" variant="outline" className="flex-1 h-11 rounded-xl border-earth/20 gap-2 text-sm font-medium" aria-label="Share product">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck,     label: "Free Shipping",  sub: "On orders ₹499+" },
                { icon: Shield,    label: "Lab Tested",     sub: "Every batch" },
                { icon: RotateCcw, label: "Easy Returns",   sub: "7-day policy" },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl bg-muted/60 border border-earth/8 text-center">
                  <Icon className="h-5 w-5 text-terracotta" />
                  <p className="text-xs font-bold text-walnut leading-none">{label}</p>
                  <p className="text-[10px] text-muted-foreground leading-none">{sub}</p>
                </div>
              ))}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag.replace("-", " ")}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="nutrition" className="w-full">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="nutrition">Nutrition Facts</TabsTrigger>
              <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>

            <TabsContent value="nutrition" className="mt-6">
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold text-walnut mb-4">
                  Nutrition Information
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Per serving ({product.nutritionFacts.servingSize})
                </p>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <tbody>
                      <tr className="border-b bg-muted">
                        <td className="px-4 py-3 font-medium">Calories</td>
                        <td className="px-4 py-3 text-right">
                          {product.nutritionFacts.calories} kcal
                        </td>
                      </tr>
                      <tr className="border-b">
                        <td className="px-4 py-3 font-medium">Protein</td>
                        <td className="px-4 py-3 text-right">
                          {product.nutritionFacts.protein}g
                        </td>
                      </tr>
                      <tr className="border-b bg-muted">
                        <td className="px-4 py-3 font-medium">Fats</td>
                        <td className="px-4 py-3 text-right">
                          {product.nutritionFacts.fats}g
                        </td>
                      </tr>
                      <tr className="border-b">
                        <td className="px-4 py-3 font-medium">Carbohydrates</td>
                        <td className="px-4 py-3 text-right">
                          {product.nutritionFacts.carbs}g
                        </td>
                      </tr>
                      <tr className="bg-muted">
                        <td className="px-4 py-3 font-medium">Fiber</td>
                        <td className="px-4 py-3 text-right">
                          {product.nutritionFacts.fiber}g
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ingredients" className="mt-6">
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold text-walnut mb-4">
                  Ingredients
                </h2>
                <ul className="space-y-2">
                  {product.ingredients.map((ingredient) => (
                    <li key={ingredient} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-sage" />
                      {ingredient}
                    </li>
                  ))}
                </ul>

                {product.allergens.length > 0 && (
                  <div className="mt-6 p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                    <p className="font-medium text-destructive">
                      Allergen Warning:
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Contains: {product.allergens.join(", ")}
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="text-center py-12">
                <h2 className="text-xl font-semibold text-walnut mb-2">
                  Customer Reviews
                </h2>
                <p className="text-muted-foreground">
                  Reviews functionality coming soon!
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-walnut mb-6">
              Pairs Well With
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />

      {/* Sticky mobile Add to Cart bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-earth/10 px-4 py-3 shadow-2xl">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-walnut truncate">{product.name}</p>
            <p className="text-sm font-black text-terracotta">₹{(selectedVariant.price * quantity).toLocaleString()}</p>
          </div>
          <Button
            className={`h-12 px-6 rounded-2xl font-bold text-sm gap-2 transition-all duration-300 ${
              isAdding
                ? "bg-sage text-white"
                : "bg-terracotta hover:bg-terracotta/90 text-white shadow-lg shadow-terracotta/25"
            }`}
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            {isAdding ? (
              <><Check className="h-4 w-4" /> Added!</>
            ) : (
              <><ShoppingBag className="h-4 w-4" /> Add to Cart</>
            )}
          </Button>
        </div>
      </div>

      {/* Frequently Bought Together Section */}
      <FrequentlyBoughtTogether 
        currentProductSlug={product.slug}
        currentProductName={product.name}
      />
    </>
  );
}
