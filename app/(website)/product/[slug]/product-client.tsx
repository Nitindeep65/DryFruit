"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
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
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  Maximize2,
  X,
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
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>("why");
  const [subscriptionInterval, setSubscriptionInterval] = useState<"monthly" | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const uploadedImages = (product.images || []).filter(Boolean);
  
  const displayImages = uploadedImages.length > 0
    ? uploadedImages.map((imgUrl, idx) => ({
        url: imgUrl,
        label: idx === 0 ? "Front View" : idx === 1 ? "Detail View" : `Alternate View ${idx}`,
        title: product.name,
      }))
    : [
        { emoji: "📦", label: "Front Pack", title: `${product.name} (Pack)` },
        { emoji: product.category === "nuts" ? "🥜" : product.category === "dried-fruits" ? "🍇" : "🌿", label: "Inside Detail", title: "Premium Quality Detail" },
        { emoji: "🏔️", label: "Lifestyle / Origin", title: "Direct from Kashmiri Farms" }
      ];

  const nextImage = () => {
    setActiveImgIdx((prev) => (prev + 1) % displayImages.length);
  };

  const prevImage = () => {
    setActiveImgIdx((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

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

  const subPrice = Math.round(selectedVariant.price * 0.9);
  const currentPrice = subscriptionInterval === "monthly" ? subPrice : selectedVariant.price;

  const handleAddToCart = () => {
    setIsAdding(true);
    addItem(product, selectedVariant, quantity, subscriptionInterval);
    
    // Track add to cart event
    trackAddToCart(
      product.slug,
      selectedVariant.id,
      quantity,
      {
        category: product.category,
        name: product.name,
        price: currentPrice,
        variant: `${selectedVariant.weight}${selectedVariant.weightUnit}`,
        subscriptionInterval: subscriptionInterval || "once",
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
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-[#FAF8F5] to-muted shadow-xl border border-earth/10 group">
              {/* Main Image Slider with Framer Motion */}
              <div className="absolute inset-0 w-full h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImgIdx}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.03 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full cursor-zoom-in flex items-center justify-center"
                    onClick={() => setIsLightboxOpen(true)}
                  >
                    {"url" in displayImages[activeImgIdx] ? (
                      <Image
                        src={(displayImages[activeImgIdx] as any).url}
                        alt={`${product.name} - ${(displayImages[activeImgIdx] as any).label}`}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority={activeImgIdx === 0}
                        unoptimized={(displayImages[activeImgIdx] as any).url.startsWith("/uploads/")}
                      />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${
                        product.category === "nuts" ? "from-amber-100 via-orange-50 to-yellow-100" :
                        product.category === "dried-fruits" ? "from-purple-100 via-pink-50 to-rose-100" :
                        "from-green-100 via-emerald-50 to-teal-100"
                      } flex flex-col items-center justify-center p-6 text-center select-none`}>
                        <span className="text-[100px] mb-4 drop-shadow-md">
                          {(displayImages[activeImgIdx] as any).emoji}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-walnut/70 bg-white/50 backdrop-blur-xs px-3 py-1 rounded-full">
                          {(displayImages[activeImgIdx] as any).title}
                        </span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Arrows (on hover) */}
              {displayImages.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/80 backdrop-blur-md shadow-lg flex items-center justify-center hover:bg-white hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5 text-walnut" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/80 backdrop-blur-md shadow-lg flex items-center justify-center hover:bg-white hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5 text-walnut" />
                  </button>
                </>
              )}

              {/* Dot Indicators */}
              {displayImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 bg-walnut/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                  {displayImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImgIdx(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeImgIdx === idx ? "bg-terracotta w-3.5" : "bg-walnut/40 hover:bg-walnut/60 w-1.5"
                      }`}
                      aria-label={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              )}

              {/* Zoom Action Trigger Overlay */}
              <button
                onClick={() => setIsLightboxOpen(true)}
                className="absolute bottom-4 right-4 z-20 h-8 w-8 rounded-lg bg-white/85 backdrop-blur-xs hover:bg-white text-walnut shadow-sm flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-105 cursor-pointer"
                aria-label="Zoom image"
              >
                <Maximize2 className="h-4 w-4" />
              </button>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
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
                className="absolute top-4 right-4 h-12 w-12 rounded-full bg-white/95 backdrop-blur-sm shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-20"
              >
                <Heart className="h-5 w-5 text-walnut" />
              </button>
            </div>

            {/* Thumbnail Selectors */}
            {displayImages.length > 1 && (
              <div className="flex gap-3 justify-center flex-wrap">
                {displayImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImgIdx(i)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden flex items-center justify-center relative cursor-pointer transition-all ${
                      activeImgIdx === i ? "border-terracotta bg-terracotta/5 shadow-md scale-105" : "border-earth/10 hover:border-earth/30 bg-white"
                    }`}
                  >
                    {"url" in img ? (
                      <Image
                        src={(img as any).url}
                        alt={`Thumbnail ${i + 1}`}
                        fill
                        className="object-cover"
                        sizes="64px"
                        unoptimized={(img as any).url.startsWith("/uploads/")}
                      />
                    ) : (
                      <span className="text-2xl select-none">{(img as any).emoji}</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Certifications Bar */}
            <div className="flex flex-wrap gap-3 justify-center pt-2">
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
                <span className="text-muted-foreground">
                  {product.certifications.join(", ")} Certified
                </span>
              </div>
            </div>

            <p className="text-muted-foreground">{product.description}</p>

            {/* Rating near price */}
            <div className="flex items-center gap-1.5 text-sm bg-amber-50/50 border border-amber-100 rounded-xl px-3 py-2 w-fit">
              <Star className="h-4 w-4 fill-gold text-gold" />
              <span className="font-bold text-walnut">{product.rating}</span>
              <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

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

            {/* Subscribe & Save Block */}
            <div className="space-y-3">
              <label className="font-bold text-sm text-walnut block">
                Purchase Options
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {/* One-Time */}
                <div
                  onClick={() => setSubscriptionInterval(null)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    subscriptionInterval === null
                      ? "border-walnut bg-walnut/[0.02] shadow-sm"
                      : "border-earth/12 bg-white hover:border-earth/25"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      subscriptionInterval === null ? "border-walnut" : "border-earth/30"
                    }`}>
                      {subscriptionInterval === null && <div className="h-2.5 w-2.5 rounded-full bg-walnut" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-walnut">One-Time Purchase</p>
                      <p className="text-[11px] text-muted-foreground">Standard single order delivery</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-walnut">₹{selectedVariant.price}</span>
                </div>

                {/* Subscribe & Save */}
                <div
                  onClick={() => setSubscriptionInterval("monthly")}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    subscriptionInterval === "monthly"
                      ? "border-emerald-600 bg-emerald-50/10 shadow-sm"
                      : "border-earth/12 bg-white hover:border-earth/25"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      subscriptionInterval === "monthly" ? "border-emerald-600" : "border-earth/30"
                    }`}>
                      {subscriptionInterval === "monthly" && <div className="h-2.5 w-2.5 rounded-full bg-emerald-600" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-walnut flex items-center gap-1.5">
                        Subscribe & Save (10% Off) <span className="text-[9px] font-black text-white bg-emerald-600 rounded-full px-2 py-0.5 uppercase tracking-wide">Save ₹{selectedVariant.price - subPrice}</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">🔄 Auto-delivered monthly · Cancel anytime</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-emerald-700">₹{subPrice}</span>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="p-4 bg-muted rounded-xl">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-walnut">
                  ₹{currentPrice}
                </span>
                {(selectedVariant.compareAtPrice || subscriptionInterval === "monthly") && (
                  <span className="text-lg text-muted-foreground line-through">
                    ₹{subscriptionInterval === "monthly" ? selectedVariant.price : selectedVariant.compareAtPrice}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                ₹{Math.round((currentPrice / selectedVariant.weight) * 100)} per 100g • In Stock
                {subscriptionInterval === "monthly" && <span className="text-emerald-600 font-bold ml-1.5">(10% Subscription Discount Applied)</span>}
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
                  = <span className="font-bold text-walnut">₹{(currentPrice * quantity).toLocaleString()}</span>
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
                    Add to Cart · ₹{(currentPrice * quantity).toLocaleString()}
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

        {/* Collapsible Accordion Sections */}
        <div className="mt-16 space-y-3">
          {[
            {
              id: "why",
              title: "Why ValleyNuts & How to Use",
              icon: Sparkles,
              content: (
                <div className="space-y-3 text-sm text-walnut/70 leading-relaxed">
                  <p>{product.description}</p>
                  <div>
                    <span className="font-bold text-walnut">How to use:</span>
                    <ul className="list-disc pl-4 mt-1 space-y-1">
                      {product.category === "nuts" && (
                        <>
                          <li>Soak 5-6 almonds/walnuts in water overnight and eat peel-less in the morning.</li>
                          <li>Crush and add to oatmeal, smoothies, or salads for crunch.</li>
                          <li>Eat raw as a healthy mid-day energy booster.</li>
                        </>
                      )}
                      {product.category === "dried-fruits" && (
                        <>
                          <li>Eat directly as a natural pre-workout sweetener.</li>
                          <li>Chop and use as a sugar substitute in cakes and puddings.</li>
                        </>
                      )}
                      {product.category === "seeds" && (
                        <>
                          <li>Sprinkle over yogurt, salads, or oatmeal.</li>
                          <li>Soak chia seeds in water/milk for 15 minutes to make pudding.</li>
                        </>
                      )}
                      {!["nuts", "dried-fruits", "seeds"].includes(product.category) && (
                        <li>Consume daily as part of a balanced diet.</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <span className="font-bold text-walnut">Who it's for:</span> Ideal for fitness enthusiasts, growing kids, seniors, and anyone seeking pure, clean nutrition.
                  </div>
                  <div>
                    <span className="font-bold text-walnut">Storage:</span> Store in a cool, dry place in an airtight container. Refrigeration recommended for extended shelf life.
                  </div>
                </div>
              )
            },
            {
              id: "origin",
              title: "Origin & Sourcing",
              icon: MapPin,
              content: (
                <div className="text-sm text-walnut/70 leading-relaxed space-y-2">
                  <p>Sourced directly from registered orchards in <span className="font-semibold text-walnut">{product.origin}</span>, Jammu & Kashmir.</p>
                  <p>By eliminating middle-men, we ensure that the farmers receive fair value for their harvest while you get the freshest produce possible.</p>
                </div>
              )
            },
            {
              id: "nutrition",
              title: "Nutrition Facts & Ingredients",
              icon: Leaf,
              content: (
                <div className="space-y-4">
                  <div className="border rounded-2xl overflow-hidden bg-white">
                    <table className="w-full text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-muted text-walnut border-b">
                          <th className="px-4 py-2.5 font-bold text-left">Nutrition Info</th>
                          <th className="px-4 py-2.5 font-bold text-right">Per Serving ({product.nutritionFacts.servingSize})</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="px-4 py-2 font-medium">Calories</td>
                          <td className="px-4 py-2 text-right">{product.nutritionFacts.calories} kcal</td>
                        </tr>
                        <tr className="border-b">
                          <td className="px-4 py-2 font-medium">Protein</td>
                          <td className="px-4 py-2 text-right">{product.nutritionFacts.protein}g</td>
                        </tr>
                        <tr className="border-b">
                          <td className="px-4 py-2 font-medium">Fats</td>
                          <td className="px-4 py-2 text-right">{product.nutritionFacts.fats}g</td>
                        </tr>
                        <tr className="border-b">
                          <td className="px-4 py-2 font-medium">Carbohydrates</td>
                          <td className="px-4 py-2 text-right">{product.nutritionFacts.carbs}g</td>
                        </tr>
                        <tr className="last:border-b-0">
                          <td className="px-4 py-2 font-medium">Fiber</td>
                          <td className="px-4 py-2 text-right">{product.nutritionFacts.fiber}g</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <span className="font-bold text-sm text-walnut">Ingredients:</span>
                    <p className="text-xs sm:text-sm text-walnut/70 mt-1">{product.ingredients.join(", ")}</p>
                  </div>
                  {product.allergens.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                      <p className="font-bold text-red-700 text-xs uppercase tracking-wider">Allergen Warning</p>
                      <p className="text-xs text-red-600 mt-0.5">Contains: {product.allergens.join(", ")}</p>
                    </div>
                  )}
                </div>
              )
            },
            {
              id: "lab",
              title: "Lab Testing Details",
              icon: Shield,
              content: (
                <div className="text-sm text-walnut/70 leading-relaxed space-y-3">
                  <p>Tested for over 34+ parameters including heavy metals, pesticide residues, and aflatoxins at NABL-accredited third-party laboratories.</p>
                  <a href="/lab-report-sample.pdf" target="_blank" className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta hover:underline">
                    Download Sample Lab Report <ChevronRight className="h-3 w-3" />
                  </a>
                </div>
              )
            }
          ].map((section) => {
            const Open = openSection === section.id;
            const Icon = section.icon;
            return (
              <div key={section.id} className="border border-earth/10 rounded-2xl overflow-hidden bg-white shadow-sm transition-all duration-200">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-walnut hover:bg-cream/20 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm sm:text-base">
                    <Icon className="h-4.5 w-4.5 text-terracotta" />
                    {section.title}
                  </span>
                  <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${Open ? "rotate-180" : ""}`} />
                </button>
                {Open && (
                  <div className="px-5 pb-5 pt-2 border-t border-earth/6 bg-[#FAF8F5]/30">
                    {section.content}
                  </div>
                )}
              </div>
            );
          })}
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
            <p className="text-sm font-black text-terracotta">
              ₹{(currentPrice * quantity).toLocaleString()}
              {subscriptionInterval === "monthly" && <span className="text-[10px] text-emerald-600 font-bold ml-1">🔄 Monthly</span>}
            </p>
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

      {/* Lightbox / Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4"
            onClick={() => setIsLightboxOpen(false)}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 right-6 h-12 w-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
              aria-label="Close image overlay"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Previous Image Button */}
            {displayImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 md:left-8 h-14 w-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-8 w-8" />
              </button>
            )}

            {/* Main Image Container */}
            <div
              className="relative max-w-[95vw] max-h-[75vh] aspect-square w-full md:w-[600px] flex items-center justify-center bg-transparent"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImgIdx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="w-full h-full relative"
                >
                  {"url" in displayImages[activeImgIdx] ? (
                    <Image
                      src={(displayImages[activeImgIdx] as any).url}
                      alt={`${product.name} - ${(displayImages[activeImgIdx] as any).label}`}
                      fill
                      className="object-contain"
                      unoptimized={(displayImages[activeImgIdx] as any).url.startsWith("/uploads/")}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-6">
                      <span className="text-[120px] mb-4 select-none">
                        {(displayImages[activeImgIdx] as any).emoji}
                      </span>
                      <span className="text-sm font-bold text-white/70 bg-white/10 px-4 py-2 rounded-full">
                        {(displayImages[activeImgIdx] as any).title}
                      </span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Next Image Button */}
            {displayImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 md:right-8 h-14 w-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="h-8 w-8" />
              </button>
            )}

            {/* Dots inside Lightbox */}
            {displayImages.length > 1 && (
              <div className="absolute bottom-8 flex gap-2">
                {displayImages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIdx(idx);
                    }}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      activeImgIdx === idx ? "bg-white w-5" : "bg-white/30 hover:bg-white/60 w-2.5"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
