"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCard } from "@/components/product-card";
import { categories, goals, Category, Goal } from "@/lib/data";
import { useProductStore } from "@/lib/store";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  SlidersHorizontal,
  X,
  Grid3X3,
  List,
  Package,
  Heart,
  TrendingUp,
  ShoppingBag,
  Filter,
  RotateCcw,
  Search,
  Truck,
  Shield,
  Zap,
  ChevronDown,
  ChevronUp,
  Check,
  Sparkles,
  Award,
  Star,
  MapPin,
  PackageX,
  Leaf,
} from "lucide-react";

// ─── constants ────────────────────────────────────────────────────────────────

const priceRanges = [
  { id: "under-200", label: "Under ₹200", min: 0, max: 200 },
  { id: "200-500", label: "₹200 – ₹500", min: 200, max: 500 },
  { id: "500-1000", label: "₹500 – ₹1000", min: 500, max: 1000 },
  { id: "over-1000", label: "Over ₹1000", min: 1000, max: Infinity },
];

const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Top Rated" },
  { id: "newest", label: "New Arrivals" },
];

const categoryMeta: Record<string, { emoji: string; color: string; bg: string }> = {
  nuts:          { emoji: "🥜", color: "text-amber-700",  bg: "bg-amber-50 border-amber-200" },
  "dried-fruits":{ emoji: "🍇", color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  seeds:         { emoji: "🌱", color: "text-green-700",  bg: "bg-green-50 border-green-200" },
  mixes:         { emoji: "🥣", color: "text-orange-700", bg: "bg-orange-50 border-orange-200" },
  "nut-butters": { emoji: "🫙", color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" },
  "gift-boxes":  { emoji: "🎁", color: "text-rose-700",   bg: "bg-rose-50 border-rose-200" },
};

const goalMeta: Record<string, { emoji: string }> = {
  fitness:           { emoji: "💪" },
  "heart-health":    { emoji: "❤️" },
  energy:            { emoji: "⚡" },
  "weight-management":{ emoji: "⚖️" },
  kids:              { emoji: "👶" },
  budget:            { emoji: "💰" },
  "brain-health":    { emoji: "🧠" },
};

// ─── sidebar filter panel ─────────────────────────────────────────────────────

interface FilterPanelProps {
  selectedCategories: Category[];
  selectedGoals: Goal[];
  selectedPriceRanges: string[];
  selectedOrigins: string[];
  selectedLabels: string[];
  toggleCategory: (c: Category) => void;
  toggleGoal: (g: Goal) => void;
  togglePriceRange: (r: string) => void;
  toggleOrigin: (o: string) => void;
  toggleLabel: (l: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  countByCategory: Record<string, number>;
}

function FilterPanel({
  selectedCategories,
  selectedGoals,
  selectedPriceRanges,
  selectedOrigins,
  selectedLabels,
  toggleCategory,
  toggleGoal,
  togglePriceRange,
  toggleOrigin,
  toggleLabel,
  clearFilters,
  hasActiveFilters,
  countByCategory,
}: FilterPanelProps) {
  const [catOpen, setCatOpen] = useState(true);
  const [goalOpen, setGoalOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [originOpen, setOriginOpen] = useState(true);
  const [labelOpen, setLabelOpen] = useState(true);

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-base text-walnut flex items-center gap-2">
          <Filter className="h-4 w-4 text-terracotta" />
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-terracotta hover:text-terracotta/80 font-semibold transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="rounded-xl border border-earth/12 overflow-hidden">
        <button
          onClick={() => setCatOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 bg-cream/60 hover:bg-cream transition-colors"
        >
          <span className="text-sm font-semibold text-walnut flex items-center gap-2">
            <Package className="h-3.5 w-3.5 text-terracotta" />
            Category
            {selectedCategories.length > 0 && (
              <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center font-bold">
                {selectedCategories.length}
              </span>
            )}
          </span>
          {catOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {catOpen && (
          <div className="px-4 py-3 space-y-1 bg-white">
            {categories.map((cat) => {
              const meta = categoryMeta[cat.id];
              const checked = selectedCategories.includes(cat.id as Category);
              return (
                <label
                  key={cat.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    checked ? `${meta.bg} border` : "hover:bg-cream/60"
                  }`}
                >
                  <Checkbox
                    id={`cat-${cat.id}`}
                    checked={checked}
                    onCheckedChange={() => toggleCategory(cat.id as Category)}
                    className="shrink-0"
                  />
                  <span className="text-base leading-none">{meta.emoji}</span>
                  <span className={`text-sm font-medium flex-1 ${checked ? meta.color : "text-walnut/80"}`}>
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium ml-auto">{countByCategory[cat.id] ?? 0}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Goals */}
      <div className="rounded-xl border border-earth/12 overflow-hidden">
        <button
          onClick={() => setGoalOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 bg-cream/60 hover:bg-cream transition-colors"
        >
          <span className="text-sm font-semibold text-walnut flex items-center gap-2">
            <Heart className="h-3.5 w-3.5 text-terracotta" />
            Health Goal
            {selectedGoals.length > 0 && (
              <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center font-bold">
                {selectedGoals.length}
              </span>
            )}
          </span>
          {goalOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {goalOpen && (
          <div className="px-4 py-3 space-y-1 bg-white">
            {goals.map((goal) => {
              const meta = goalMeta[goal.id] ?? { emoji: "✨" };
              const checked = selectedGoals.includes(goal.id as Goal);
              return (
                <label
                  key={goal.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    checked ? "bg-sage/10 border border-sage/30" : "hover:bg-cream/60"
                  }`}
                >
                  <Checkbox
                    id={`goal-${goal.id}`}
                    checked={checked}
                    onCheckedChange={() => toggleGoal(goal.id as Goal)}
                    className="shrink-0"
                  />
                  <span className="text-base leading-none">{meta.emoji}</span>
                  <span className={`text-sm font-medium ${checked ? "text-sage" : "text-walnut/80"}`}>
                    {goal.name}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Price */}
      <div className="rounded-xl border border-earth/12 overflow-hidden">
        <button
          onClick={() => setPriceOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 bg-cream/60 hover:bg-cream transition-colors"
        >
          <span className="text-sm font-semibold text-walnut flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-terracotta" />
            Price Range
            {selectedPriceRanges.length > 0 && (
              <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center font-bold">
                {selectedPriceRanges.length}
              </span>
            )}
          </span>
          {priceOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {priceOpen && (
          <div className="px-4 py-3 space-y-1 bg-white">
            {priceRanges.map((range) => {
              const checked = selectedPriceRanges.includes(range.id);
              return (
                <label
                  key={range.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    checked ? "bg-terracotta/8 border border-terracotta/25" : "hover:bg-cream/60"
                  }`}
                >
                  <Checkbox
                    id={`price-${range.id}`}
                    checked={checked}
                    onCheckedChange={() => togglePriceRange(range.id)}
                    className="shrink-0"
                  />
                  <span className={`text-sm font-medium ${checked ? "text-terracotta" : "text-walnut/80"}`}>
                    {range.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Origin */}
      <div className="rounded-xl border border-earth/12 overflow-hidden">
        <button
          onClick={() => setOriginOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 bg-cream/60 hover:bg-cream transition-colors"
        >
          <span className="text-sm font-semibold text-walnut flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            Origin
            {selectedOrigins.length > 0 && (
              <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center font-bold">
                {selectedOrigins.length}
              </span>
            )}
          </span>
          {originOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {originOpen && (
          <div className="px-4 py-3 space-y-1 bg-white">
            {[
              { id: "kashmir", label: "Kashmiri Origin", emoji: "🏔️" },
              { id: "other", label: "Other Regions", emoji: "🇮🇳" },
            ].map((orig) => {
              const checked = selectedOrigins.includes(orig.id);
              return (
                <label
                  key={orig.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    checked ? "bg-emerald-50 border border-emerald-200" : "hover:bg-cream/60"
                  }`}
                >
                  <Checkbox
                    id={`origin-${orig.id}`}
                    checked={checked}
                    onCheckedChange={() => toggleOrigin(orig.id)}
                    className="shrink-0"
                  />
                  <span className="text-base leading-none">{orig.emoji}</span>
                  <span className={`text-sm font-medium ${checked ? "text-emerald-700 font-semibold" : "text-walnut/80"}`}>
                    {orig.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Special Labels */}
      <div className="rounded-xl border border-earth/12 overflow-hidden">
        <button
          onClick={() => setLabelOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 bg-cream/60 hover:bg-cream transition-colors"
        >
          <span className="text-sm font-semibold text-walnut flex items-center gap-2">
            <Award className="h-3.5 w-3.5 text-terracotta" />
            Special Labels
            {selectedLabels.length > 0 && (
              <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center font-bold">
                {selectedLabels.length}
              </span>
            )}
          </span>
          {labelOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>
        {labelOpen && (
          <div className="px-4 py-3 space-y-1 bg-white">
            {[
              { id: "gi-tagged", label: "GI-Tagged", emoji: "🏷️" },
              { id: "organic-raw", label: "Organic & Raw", emoji: "🍃" },
            ].map((lbl) => {
              const checked = selectedLabels.includes(lbl.id);
              return (
                <label
                  key={lbl.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    checked ? "bg-amber-50 border border-amber-200" : "hover:bg-cream/60"
                  }`}
                >
                  <Checkbox
                    id={`label-${lbl.id}`}
                    checked={checked}
                    onCheckedChange={() => toggleLabel(lbl.id)}
                    className="shrink-0"
                  />
                  <span className="text-base leading-none">{lbl.emoji}</span>
                  <span className={`text-sm font-medium ${checked ? "text-amber-800 font-semibold" : "text-walnut/80"}`}>
                    {lbl.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Trust mini-block */}
      <div className="mt-4 rounded-xl bg-gradient-to-br from-walnut/5 to-earth/5 border border-earth/12 p-4 space-y-2.5">
        {[
          { icon: Shield, text: "Lab tested every batch" },
          { icon: Truck, text: "Free shipping on ₹499+" },
          { icon: Zap,    text: "Same-day dispatch" },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2.5 text-xs text-walnut/60">
            <Icon className="h-3.5 w-3.5 text-terracotta shrink-0" />
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── list-mode product row ────────────────────────────────────────────────────

import { useCart } from "@/lib/store";
import { Toast, useToast } from "@/components/toast";
import { ProductImagePlaceholder } from "@/components/image-placeholder";
import type { Product } from "@/lib/data";

function ProductRow({ product }: { product: Product }) {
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

// ─── main shop client ─────────────────────────────────────────────────────────

export default function ShopClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") as Category | null;
  const initialGoal = searchParams.get("goal") as Goal | null;

  const [selectedCategories, setSelectedCategories] = useState<Category[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedGoals, setSelectedGoals] = useState<Goal[]>(
    initialGoal ? [initialGoal] : []
  );
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || searchParams.get("q") || ""
  );
  const [sortOpen, setSortOpen] = useState(false);

  const { products } = useProductStore();

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
      if (selectedGoals.length > 0 && !selectedGoals.some((g) => p.goals.includes(g))) return false;
      if (selectedPriceRanges.length > 0) {
        const price = p.variants[0].price;
        const match = selectedPriceRanges.some((rid) => {
          const r = priceRanges.find((x) => x.id === rid);
          return r ? price >= r.min && price < r.max : false;
        });
        if (!match) return false;
      }
      if (selectedOrigins.length > 0) {
        const isKashmiri = p.origin.toLowerCase().includes("kashmir");
        const match = selectedOrigins.some((orig) => {
          if (orig === "kashmir") return isKashmiri;
          if (orig === "other") return !isKashmiri;
          return false;
        });
        if (!match) return false;
      }
      if (selectedLabels.length > 0) {
        const match = selectedLabels.some((lbl) => {
          if (lbl === "gi-tagged") {
            return p.certifications.some(c => c.toLowerCase().includes("gi tagged") || c.toLowerCase().includes("gi-tagged"));
          }
          if (lbl === "organic-raw") {
            const isOrganic = p.certifications.some(c => c.toLowerCase().includes("organic")) || 
                              p.tags.some(t => t.toLowerCase().includes("organic")) ||
                              p.name.toLowerCase().includes("organic");
            const isRaw = p.tags.some(t => t.toLowerCase().includes("raw")) || 
                          p.description.toLowerCase().includes("raw") ||
                          p.shortDescription.toLowerCase().includes("raw") ||
                          p.name.toLowerCase().includes("raw");
            return isOrganic || isRaw;
          }
          return false;
        });
        if (!match) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.shortDescription.toLowerCase().includes(q) &&
          !p.tags.some((t) => t.includes(q)) &&
          !p.origin.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });

    switch (sortBy) {
      case "price-asc":  result = [...result].sort((a, b) => a.variants[0].price - b.variants[0].price); break;
      case "price-desc": result = [...result].sort((a, b) => b.variants[0].price - a.variants[0].price); break;
      case "rating":     result = [...result].sort((a, b) => b.rating - a.rating); break;
      case "newest":     result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    }
    return result;
  }, [selectedCategories, selectedGoals, selectedPriceRanges, selectedOrigins, selectedLabels, sortBy, searchQuery, products]);

  const toggleCategory = (c: Category) =>
    setSelectedCategories((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c]);
  const toggleGoal = (g: Goal) =>
    setSelectedGoals((p) => p.includes(g) ? p.filter((x) => x !== g) : [...p, g]);
  const togglePriceRange = (r: string) =>
    setSelectedPriceRanges((p) => p.includes(r) ? p.filter((x) => x !== r) : [...p, r]);
  const toggleOrigin = (o: string) =>
    setSelectedOrigins((p) => p.includes(o) ? p.filter((x) => x !== o) : [...p, o]);
  const toggleLabel = (l: string) =>
    setSelectedLabels((p) => p.includes(l) ? p.filter((x) => x !== l) : [...p, l]);
  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedGoals([]);
    setSelectedPriceRanges([]);
    setSelectedOrigins([]);
    setSelectedLabels([]);
    setSearchQuery("");
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedGoals.length > 0 ||
    selectedPriceRanges.length > 0 ||
    selectedOrigins.length > 0 ||
    selectedLabels.length > 0 ||
    searchQuery.trim().length > 0;

  const activeFilterCount =
    selectedCategories.length + selectedGoals.length + selectedPriceRanges.length + selectedOrigins.length + selectedLabels.length;

  const currentSort = sortOptions.find((s) => s.id === sortBy)!;

  // Count products per category for the sidebar badges
  const countByCategory = useMemo(() =>
    Object.fromEntries(categories.map(c => [c.id, products.filter(p => p.category === c.id).length])),
    [products]
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5]">

      {/* ── Hero banner ─────────────────────────────────────────────────────── */}
      <div className="bg-walnut relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-terracotta/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 left-1/4 w-72 h-72 bg-gold/8 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10 relative z-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-cream/40 mb-6">
            <Link href="/" className="hover:text-cream/70 transition-colors">Home</Link>
            <span className="text-cream/25">/</span>
            <span className="text-cream/70 font-medium">Shop</span>
          </nav>

          {/* Headline row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex items-center gap-1.5 bg-terracotta/20 text-terracotta text-[11px] font-bold px-2.5 py-1 rounded-full border border-terracotta/30">
                  <Sparkles className="h-3 w-3" /> Lab Tested
                </span>
                <span className="flex items-center gap-1.5 bg-white/8 text-cream/70 text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/15">
                  <Award className="h-3 w-3" /> FSSAI Certified
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight">
                All Products
              </h1>
              <p className="text-cream/50 text-sm mt-1">
                {filteredProducts.length} items · Direct from Kashmiri farms
              </p>
            </div>

            {/* Search bar */}
            <div className="relative w-full sm:w-72 lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/35 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products…"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-cream/35 focus:outline-none focus:border-terracotta/50 focus:bg-white/15 transition-all text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/40 hover:text-cream/80"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category pill chips */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <button
              onClick={clearFilters}
              className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                selectedCategories.length === 0
                  ? "bg-white text-walnut border-white shadow-md"
                  : "bg-white/10 border-white/20 text-cream/70 hover:bg-white/20"
              }`}
            >
              All
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${selectedCategories.length === 0 ? "bg-terracotta text-white" : "bg-white/20 text-cream/60"}`}>
                {products.length}
              </span>
            </button>
            {categories.map((cat) => {
              const meta = categoryMeta[cat.id];
              const active = selectedCategories.includes(cat.id as Category);
              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id as Category)}
                  className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                    active
                      ? "bg-terracotta border-terracotta text-white shadow-md"
                      : "bg-white/10 border-white/20 text-cream/70 hover:bg-white/20"
                  }`}
                >
                  <span>{meta.emoji}</span>
                  {cat.name}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? "bg-white/25 text-white" : "bg-white/15 text-cream/50"}`}>
                    {countByCategory[cat.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trust ticker */}
        <div className="border-t border-white/8 bg-white/5">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex gap-6 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
            {[
              { icon: Shield, text: "Lab tested every batch" },
              { icon: Truck, text: "Free shipping on ₹499+" },
              { icon: Zap, text: "Same-day dispatch" },
              { icon: Award, text: "Export quality only" },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="shrink-0 flex items-center gap-1.5 text-[11px] text-cream/50 font-medium">
                <Icon className="h-3 w-3 text-terracotta" /> {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="flex gap-7">

          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl p-4 shadow-sm border border-earth/10">
              <FilterPanel
                selectedCategories={selectedCategories}
                selectedGoals={selectedGoals}
                selectedPriceRanges={selectedPriceRanges}
                selectedOrigins={selectedOrigins}
                selectedLabels={selectedLabels}
                toggleCategory={toggleCategory}
                toggleGoal={toggleGoal}
                togglePriceRange={togglePriceRange}
                toggleOrigin={toggleOrigin}
                toggleLabel={toggleLabel}
                clearFilters={clearFilters}
                hasActiveFilters={hasActiveFilters}
                countByCategory={countByCategory}
              />
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex items-center gap-2 mb-5 flex-wrap">

              {/* Mobile filter sheet */}
              <Sheet>
                <SheetTrigger className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-earth/20 bg-white hover:bg-cream/50 transition-colors text-sm font-medium shadow-sm">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="h-4 w-4 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </SheetTrigger>
                <SheetContent side="left" className="w-80 bg-white p-0">
                  <SheetHeader className="px-5 pt-5 pb-4 border-b border-earth/10">
                    <SheetTitle className="text-walnut">Filters</SheetTitle>
                  </SheetHeader>
                  <div className="p-5 overflow-y-auto h-full pb-20">
                    <FilterPanel
                      selectedCategories={selectedCategories}
                      selectedGoals={selectedGoals}
                      selectedPriceRanges={selectedPriceRanges}
                      selectedOrigins={selectedOrigins}
                      selectedLabels={selectedLabels}
                      toggleCategory={toggleCategory}
                      toggleGoal={toggleGoal}
                      togglePriceRange={togglePriceRange}
                      toggleOrigin={toggleOrigin}
                      toggleLabel={toggleLabel}
                      clearFilters={clearFilters}
                      hasActiveFilters={hasActiveFilters}
                      countByCategory={countByCategory}
                    />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Result count */}
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-walnut">{filteredProducts.length}</span>
                <span className="hidden sm:inline"> of {products.length}</span> products
              </p>

              {/* Active filter chips */}
              <div className="flex flex-wrap items-center gap-1.5 flex-1">
                {selectedCategories.map((cat) => {
                  const meta = categoryMeta[cat];
                  const label = categories.find((c) => c.id === cat)?.name;
                  return (
                    <span key={cat} className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.bg} ${meta.color}`}>
                      {meta.emoji} {label}
                      <button onClick={() => toggleCategory(cat)} aria-label={`Remove ${label}`} className="ml-0.5">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
                {selectedGoals.map((g) => {
                  const label = goals.find((x) => x.id === g)?.name;
                  const meta = goalMeta[g] ?? { emoji: "✨" };
                  return (
                    <span key={g} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border bg-sage/10 border-sage/30 text-sage">
                      {meta.emoji} {label}
                      <button onClick={() => toggleGoal(g)} aria-label={`Remove ${label}`} className="ml-0.5">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
                {selectedPriceRanges.map((r) => {
                  const label = priceRanges.find((x) => x.id === r)?.label;
                  return (
                    <span key={r} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border bg-terracotta/8 border-terracotta/25 text-terracotta">
                      {label}
                      <button onClick={() => togglePriceRange(r)} aria-label={`Remove ${label}`} className="ml-0.5">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
                {selectedOrigins.map((orig) => {
                  const label = orig === "kashmir" ? "Kashmiri" : "Other Region";
                  return (
                    <span key={orig} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border bg-emerald-50 border-emerald-200 text-emerald-700">
                      🏔️ {label}
                      <button onClick={() => toggleOrigin(orig)} aria-label={`Remove ${label}`} className="ml-0.5">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
                {selectedLabels.map((lbl) => {
                  const label = lbl === "gi-tagged" ? "GI-Tagged" : "Organic & Raw";
                  return (
                    <span key={lbl} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border bg-amber-50 border-amber-200 text-amber-800">
                      🏷️ {label}
                      <button onClick={() => toggleLabel(lbl)} aria-label={`Remove ${label}`} className="ml-0.5">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
                {searchQuery && (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border bg-earth/8 border-earth/25 text-earth">
                    "{searchQuery}"
                    <button onClick={() => setSearchQuery("")} aria-label="Clear search" className="ml-0.5">
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                )}
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-xs text-terracotta hover:text-terracotta/80 font-semibold flex items-center gap-1 ml-1">
                    <RotateCcw className="h-3 w-3" /> Clear
                  </button>
                )}
              </div>

              {/* Right controls */}
              <div className="flex items-center gap-2 ml-auto shrink-0">
                {/* Sort dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setSortOpen((v) => !v)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-earth/20 bg-white hover:bg-cream/50 transition-colors text-sm font-medium shadow-sm"
                  >
                    <span className="text-muted-foreground text-xs hidden sm:inline">Sort:</span>
                    <span className="text-walnut text-xs sm:text-sm">{currentSort.label}</span>
                    <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${sortOpen ? "rotate-180" : ""}`} />
                  </button>
                  {sortOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-earth/15 shadow-xl z-20 overflow-hidden">
                      {sortOptions.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => { setSortBy(opt.id); setSortOpen(false); }}
                          className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                            sortBy === opt.id
                              ? "bg-terracotta/8 text-terracotta font-semibold"
                              : "text-walnut/80 hover:bg-cream/60"
                          }`}
                        >
                          {opt.label}
                          {sortBy === opt.id && <Check className="h-3.5 w-3.5" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* View toggle */}
                <div className="flex items-center bg-white border border-earth/20 rounded-xl overflow-hidden shadow-sm">
                  <button
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`p-2 transition-colors ${viewMode === "grid" ? "bg-walnut text-white" : "text-muted-foreground hover:bg-cream/50"}`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`p-2 transition-colors ${viewMode === "list" ? "bg-walnut text-white" : "text-muted-foreground hover:bg-cream/50"}`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Products */}
            <AnimatePresence mode="wait">
              {filteredProducts.length > 0 ? (
                viewMode === "grid" ? (
                  <motion.div 
                    className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {filteredProducts.map((product, index) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ 
                          duration: 0.4, 
                          delay: index * 0.05,
                          ease: [0.25, 0.46, 0.45, 0.94] as const
                        }}
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div 
                    className="flex flex-col gap-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {filteredProducts.map((product, index) => (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ 
                          duration: 0.3, 
                          delay: index * 0.04,
                          ease: [0.25, 0.46, 0.45, 0.94] as const
                        }}
                      >
                        <ProductRow product={product} />
                      </motion.div>
                    ))}
                  </motion.div>
                )
              ) : (
                /* Enhanced Empty state */
                <motion.div 
                  className="flex flex-col items-center justify-center py-24 text-center"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div 
                    className="relative mb-6"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center shadow-lg border border-amber-200">
                      <PackageX className="h-10 w-10 text-amber-600" />
                    </div>
                    <motion.div
                      className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-terracotta flex items-center justify-center"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Leaf className="h-4 w-4 text-white" />
                    </motion.div>
                  </motion.div>
                  <h3 className="text-xl font-bold text-walnut mb-2">No products found</h3>
                  <p className="text-muted-foreground text-sm mb-6 max-w-xs leading-relaxed">
                    Try a different search term or remove some filters to discover our premium dry fruits.
                  </p>
                  <motion.button
                    onClick={clearFilters}
                    className="flex items-center gap-2 bg-terracotta hover:bg-terracotta/90 text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear all filters
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
