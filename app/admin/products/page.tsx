"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Plus, Search, Filter, MoreHorizontal, Edit2, Trash2, Eye, Package, Star, CheckSquare,
  X, ArrowUpDown, Grid3X3, List, ImagePlus, Loader2, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { categories } from "@/lib/data";
import { Product } from "@/lib/data";
import { useProductStore } from "@/lib/store";
import { toast } from "sonner";

const categoryColors: Record<string, string> = {
  nuts: "bg-amber-100 text-amber-800 border-amber-200",
  "dried-fruits": "bg-purple-100 text-purple-800 border-purple-200",
  seeds: "bg-green-100 text-green-800 border-green-200",
  mixes: "bg-orange-100 text-orange-800 border-orange-200",
  "nut-butters": "bg-stone-100 text-stone-800 border-stone-200",
  "gift-boxes": "bg-rose-100 text-rose-800 border-rose-200",
};

const emptyForm = {
  name: "", description: "", shortDescription: "", category: "nuts",
  origin: "", price: "", compareAtPrice: "", weight: "250", weightUnit: "g",
  inStock: true, isBestseller: false, isNew: false,
};

const unitOptions = ["g", "kg", "ml"].map((unit) => ({ value: unit, label: unit }));
const stockOptions = [{ value: "all", label: "All Stock" }, { value: "in", label: "In Stock" }, { value: "out", label: "Out of Stock" }];
const sortOptions = [{ value: "name", label: "Name" }, { value: "price", label: "Price" }, { value: "rating", label: "Rating" }];
const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));

/** What is missing or wrong in the form. The keys are the ids of the fields. */
function findErrors({ name, price, compareAtPrice, weight }: typeof emptyForm) {
  const whole = (text: string) => /^\d*$/.test(text);
  const errors: Record<string, string> = {};
  if (!name) errors["product-name"] = "Write the name of the product.";
  if (!price) errors["product-price"] = "Write the price in rupees.";
  else if (!whole(price)) errors["product-price"] = "Write whole rupees, for example 299.";
  if (!whole(compareAtPrice)) errors["product-compare"] = "Write whole rupees, for example 399.";
  if (!whole(weight)) errors["product-weight"] = "Write a whole number, for example 250.";
  return errors;
}

function FieldError({ id, errors }: { id: string; errors: Record<string, string> }) {
  return errors[id] ? <p id={`${id}-error`} className="text-xs leading-snug text-destructive">{errors[id]}</p> : null;
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, deleteProducts, fetchProducts } = useProductStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [formData, setFormData] = useState(emptyForm);
  const [sortBy, setSortBy] = useState<"name" | "price" | "rating">("name");

  // ── Image upload state ──
  const [productImages, setProductImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [confirm, question] = useConfirm();
  /** After the first try to save, an error stays until its field is right. */
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? findErrors(formData) : {};
  /** What a field needs to show and announce its error. */
  const field = (id: string) => ({
    id,
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  });

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = products
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.origin.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in" && p.variants.some((v) => v.inStock)) ||
        (stockFilter === "out" && p.variants.every((v) => !v.inStock));
      return matchesSearch && matchesCategory && matchesStock;
    })
    .sort((a, b) => {
      if (sortBy === "price") return (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0);
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return a.name.localeCompare(b.name);
    });

  const stats = {
    total: products.length,
    inStock: products.filter((p) => p.variants.some((v) => v.inStock)).length,
    outOfStock: products.filter((p) => p.variants.every((v) => !v.inStock)).length,
    bestsellers: products.filter((p) => p.isBestseller).length,
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (!next.delete(id)) next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts.map((p) => p.id)));
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingProduct(null);
    setFormData(emptyForm);
    setProductImages([]);
    setShowErrors(false);
  };

  // ── Image upload handler ──
  const handleImageFile = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setProductImages((prev) => [...prev, data.url]);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (url: string) => {
    setProductImages((prev) => prev.filter((u) => u !== url));
    if (url.startsWith("/uploads/")) {
      try {
        await fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: "DELETE" });
      } catch {
        /* ignore */
      }
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
    e.target.value = ""; // so the same file can be chosen again
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const [firstWrong] = Object.keys(findErrors(formData));
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(firstWrong)?.focus();
    setSaving(true);
    try {
      if (editingProduct) {
        const ok = await updateProduct(editingProduct.id, {
          name: formData.name,
          description: formData.description,
          shortDescription: formData.shortDescription,
          category: formData.category as Product["category"],
          origin: formData.origin,
          isBestseller: formData.isBestseller,
          isNew: formData.isNew,
          images: productImages,
          variants: editingProduct.variants.map((v, i) =>
            i === 0
              ? {
                  ...v,
                  price: parseInt(formData.price) || v.price,
                  compareAtPrice: formData.compareAtPrice
                    ? parseInt(formData.compareAtPrice)
                    : v.compareAtPrice,
                  weight: parseInt(formData.weight) || v.weight,
                  weightUnit: formData.weightUnit as "g" | "kg" | "ml" | "oz",
                  inStock: formData.inStock,
                }
              : v
          ),
        });
        if (ok) toast.success("Product updated");
        else toast.error("Failed to update product");
      } else {
        const slug = slugify(formData.name);
        const newProduct: Product = {
          id: `product-${Date.now()}`,
          name: formData.name,
          slug,
          description: formData.description,
          shortDescription: formData.shortDescription,
          category: formData.category as Product["category"],
          goals: [],
          images: productImages,
          variants: [
            {
              id: `variant-${Date.now()}`,
              weight: parseInt(formData.weight) || 250,
              weightUnit: formData.weightUnit as "g" | "kg" | "ml" | "oz",
              grade: "premium",
              price: parseInt(formData.price) || 0,
              compareAtPrice: formData.compareAtPrice
                ? parseInt(formData.compareAtPrice)
                : undefined,
              sku: `SKU-${Date.now()}`,
              inStock: formData.inStock,
            },
          ],
          nutritionFacts: { servingSize: "30g", calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 },
          ingredients: [],
          allergens: [],
          origin: formData.origin,
          certifications: [],
          rating: 0,
          reviewCount: 0,
          tags: [],
          isBestseller: formData.isBestseller,
          isNew: formData.isNew,
          pairsWith: [],
        };
        const ok = await addProduct(newProduct);
        if (ok) toast.success("Product added — visible on website now");
        else toast.error("Failed to add product");
      }
      closeDialog();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      shortDescription: product.shortDescription,
      category: product.category,
      origin: product.origin,
      price: product.variants[0]?.price.toString() || "",
      compareAtPrice: product.variants[0]?.compareAtPrice?.toString() || "",
      weight: product.variants[0]?.weight.toString() || "250",
      weightUnit: product.variants[0]?.weightUnit || "g",
      inStock: product.variants[0]?.inStock ?? true,
      isBestseller: product.isBestseller ?? false,
      isNew: product.isNew ?? false,
    });
    setProductImages(product.images?.length ? [...product.images] : []);
    setIsDialogOpen(true);
  };

  const handleToggleStock = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const ok = await updateProduct(productId, {
      variants: product.variants.map((v) => ({ ...v, inStock: !v.inStock })),
    });
    if (ok) toast.success("Stock status updated");
    else toast.error("Failed to update stock");
  };

  const handleDeleteOne = async (productId: string) => {
    const name = products.find((p) => p.id === productId)?.name ?? "It";
    const sure = await confirm({
      title: "Delete this product?",
      text: `${name} leaves the shop at once, with all its pack sizes. This cannot be undone.`,
      action: "Delete the product",
    });
    if (!sure) return;
    const ok = await deleteProduct(productId);
    if (ok) toast.success("Product deleted");
    else toast.error("Failed to delete product");
  };

  const handleBulkDelete = async () => {
    const one = selectedIds.size === 1;
    const sure = await confirm({
      title: `Delete ${selectedIds.size} ${one ? "product" : "products"}?`,
      text: `${one ? "It leaves" : "They leave"} the shop at once, with all pack sizes. This cannot be undone.`,
      action: one ? "Delete the product" : `Delete ${selectedIds.size} products`,
      keep: one ? undefined : "Keep them",
    });
    if (!sure) return;
    await deleteProducts([...selectedIds]);
    toast.success(`Deleted ${selectedIds.size} products`);
    setSelectedIds(new Set());
    await fetchProducts();
  };

  return (
    <div className="space-y-5">
      {question}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product catalog · {products.length} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline" size="sm"
            className="gap-1.5 h-9 border-earth/20 text-xs text-muted-foreground"
            onClick={async () => {
              const sure = await confirm({
                title: "Reload products from server?",
                text: "The list is loaded again, as the shop has it now. Nothing is changed or deleted.",
                action: "Reload the list",
                keep: "Not now",
                harmless: true,
              });
              if (sure) {
                await fetchProducts();
                toast.success("Products refreshed");
              }
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset
          </Button>
          <Button
            className="bg-terracotta hover:bg-terracotta/90 text-white text-sm h-9 gap-1.5"
            onClick={() => { setEditingProduct(null); setFormData(emptyForm); setProductImages([]); setIsDialogOpen(true); }}
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); }}>
            <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-walnut text-base">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </DialogTitle>
              </DialogHeader>

              <form noValidate onSubmit={handleSubmit} className="space-y-4 pt-1">

                {/* ── Image Upload ── */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Product Images</Label>
                  {productImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {productImages.map((url) => (
                        <div key={url} className="relative aspect-square rounded-lg overflow-hidden border border-earth/15 group">
                          <Image src={url} alt="" fill className="object-cover" sizes="120px" unoptimized={url.startsWith("blob:")} />
                          <button
                            type="button"
                            onClick={() => removeImage(url)}
                            aria-label="Remove this image"
                            className="absolute top-1 right-1 h-7 w-7 rounded-full bg-destructive text-white flex items-center justify-center transition-opacity focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={uploading}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-earth/50 text-muted-foreground transition-colors outline-none hover:border-terracotta focus-visible:border-walnut focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {uploading ? (
                      <Loader2 className="h-8 w-8 animate-spin text-terracotta" aria-label="Uploading" />
                    ) : (
                      <>
                        <ImagePlus className="h-7 w-7 text-earth" aria-hidden="true" />
                        <span className="text-xs font-medium">Add image (click or drag)</span>
                      </>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    hidden
                    onChange={handleFilePick}
                  />
                </div>

                {/* ── Name + Category ── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="product-name" className="text-xs font-semibold">Product Name *</Label>
                    <Input
                      {...field("product-name")}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Kashmiri Mamra Almonds"
                      aria-required className="h-9 pointer-coarse:h-11"
                    />
                    <FieldError id="product-name" errors={errors} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="product-category" className="text-xs font-semibold">Category *</Label>
                    <SelectField
                      id="product-category" title="Category" options={categoryOptions}
                      value={formData.category} onValueChange={(category) => setFormData({ ...formData, category })}
                      compact
                    />
                  </div>
                </div>

                {/* ── Descriptions ── */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Short Description</Label>
                  <Input
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief tagline shown on product cards"
                    className="h-9 pointer-coarse:h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Full Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed product description including origin, benefits, and usage"
                    rows={4}
                  />
                </div>

                {/* ── Pricing + Origin ── */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="product-price" className="text-xs font-semibold">Price (₹) *</Label>
                    <NumberField
                      {...field("product-price")} value={formData.price}
                      onValueChange={(price) => setFormData({ ...formData, price })}
                      placeholder="299" aria-required className="h-9 pointer-coarse:h-11"
                    />
                    <FieldError id="product-price" errors={errors} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="product-compare" className="text-xs font-semibold">Compare at (₹)</Label>
                    <NumberField
                      {...field("product-compare")} value={formData.compareAtPrice}
                      onValueChange={(compareAtPrice) => setFormData({ ...formData, compareAtPrice })}
                      placeholder="399" className="h-9 pointer-coarse:h-11"
                    />
                    <FieldError id="product-compare" errors={errors} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Origin</Label>
                    <Input
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      placeholder="Kashmir, India" className="h-9 pointer-coarse:h-11"
                    />
                  </div>
                </div>

                {/* ── Weight ── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="product-weight" className="text-xs font-semibold">Weight / Volume</Label>
                    <div className="flex gap-2">
                      <NumberField
                        {...field("product-weight")} value={formData.weight}
                        onValueChange={(weight) => setFormData({ ...formData, weight })}
                        className="h-9 pointer-coarse:h-11"
                      />
                      <SelectField
                        aria-label="Unit" title="Unit" options={unitOptions}
                        value={formData.weightUnit} onValueChange={(weightUnit) => setFormData({ ...formData, weightUnit })}
                        compact className="w-20"
                      />
                    </div>
                    <FieldError id="product-weight" errors={errors} />
                  </div>
                </div>

                {/* ── Toggles ── */}
                <div className="flex flex-wrap gap-6 py-1 border-t border-earth/8 pt-3">
                  {(
                    [
                      { key: "inStock", label: "In Stock" },
                      { key: "isBestseller", label: "Bestseller" },
                      { key: "isNew", label: "New Arrival" },
                    ] as { key: keyof typeof formData; label: string }[]
                  ).map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2">
                      <Switch
                        checked={formData[key] as boolean}
                        onCheckedChange={(v) => setFormData({ ...formData, [key]: v })}
                      />
                      <Label className="text-sm cursor-pointer">{label}</Label>
                    </div>
                  ))}
                </div>

                {/* ── Actions ── */}
                <div className="flex gap-3 pt-1">
                  <Button
                    type="submit"
                    className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5"
                    disabled={uploading || saving}
                  >
                    {(uploading || saving) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {editingProduct ? "Save Changes" : "Add Product"}
                  </Button>
                  <Button type="button" variant="outline" className="h-9" onClick={closeDialog}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Products", value: stats.total, color: "text-walnut" },
          { label: "In Stock", value: stats.inStock, color: "text-sage" },
          { label: "Out of Stock", value: stats.outOfStock, color: "text-red-500" },
          { label: "Bestsellers", value: stats.bestsellers, color: "text-gold" },
        ].map((s) => (
          <Card key={s.label} className="border-0 shadow-sm bg-white">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="p-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search products, origin..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-sm"
              />
            </div>
            <SelectField
              aria-label="Category" title="Category" before={<Filter className="h-3.5 w-3.5 shrink-0" />}
              options={[{ value: "all", label: "All Categories" }, ...categoryOptions]}
              value={selectedCategory} onValueChange={setSelectedCategory}
              compact className="sm:w-44"
            />
            <SelectField
              aria-label="Stock" title="Stock" options={stockOptions}
              value={stockFilter} onValueChange={setStockFilter}
              compact className="sm:w-36"
            />
            <SelectField
              aria-label="Sort by" title="Sort by" before={<ArrowUpDown className="h-3.5 w-3.5 shrink-0" />}
              options={sortOptions}
              value={sortBy} onValueChange={(v) => setSortBy(v as "name" | "price" | "rating")}
              compact className="sm:w-32"
            />
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded ${viewMode === "table" ? "bg-white shadow-sm" : "text-muted-foreground"}`}
              ><List className="h-4 w-4" /></button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded ${viewMode === "grid" ? "bg-white shadow-sm" : "text-muted-foreground"}`}
              ><Grid3X3 className="h-4 w-4" /></button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-3 bg-walnut text-white rounded-xl shadow-lg"
          >
            <CheckSquare className="h-4 w-4 text-cream/70" />
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <div className="flex items-center gap-2 ml-auto">
              <Button
                size="sm" variant="ghost"
                className="text-cream/80 hover:text-white hover:bg-white/10 h-7 text-xs"
                onClick={handleBulkDelete}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
              </Button>
              <Button
                size="sm" variant="ghost"
                className="text-cream/80 hover:text-white hover:bg-white/10 h-7 text-xs"
                onClick={() => setSelectedIds(new Set())}
              >
                <X className="h-3.5 w-3.5 mr-1" /> Clear
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products Table */}
      {viewMode === "table" ? (
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-earth/8 bg-muted/30">
                    <th className="py-3 px-4 w-10">
                      <Checkbox className="size-5" aria-label="Choose all products"
                        checked={selectedIds.size === filteredProducts.length && filteredProducts.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Product</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Category</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Price</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Rating</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Stock</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Tags</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, index) => (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className={`border-b border-earth/5 last:border-0 hover:bg-muted/20 transition-colors ${selectedIds.has(product.id) ? "bg-terracotta/5" : ""}`}
                    >
                      <td className="py-3 px-4">
                        <Checkbox className="size-5" aria-label={`Choose ${product.name}`}
                          checked={selectedIds.has(product.id)} onChange={() => toggleSelect(product.id)} />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex-shrink-0 border border-earth/10 overflow-hidden relative">
                            {product.images?.[0] ? (
                              <Image
                                src={product.images[0]} alt={product.name}
                                fill className="object-cover" sizes="40px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="h-5 w-5 text-earth/40" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-walnut">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.origin}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge className={`${categoryColors[product.category] || "bg-gray-100"} border text-xs font-medium`}>
                          {categories.find((c) => c.id === product.category)?.name || product.category}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-sm font-bold text-walnut">₹{product.variants[0]?.price}</p>
                        {product.variants[0]?.compareAtPrice && (
                          <p className="text-xs text-muted-foreground line-through">₹{product.variants[0].compareAtPrice}</p>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-semibold text-walnut">{product.rating || "—"}</span>
                          {product.reviewCount > 0 && (
                            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <button onClick={() => handleToggleStock(product.id)}>
                          <Badge className={`text-xs cursor-pointer transition-colors ${product.variants[0]?.inStock ? "bg-sage/15 text-sage border-sage/20 border" : "bg-red-50 text-red-600 border-red-200 border"}`}>
                            {product.variants[0]?.inStock ? "In Stock" : "Out of Stock"}
                          </Badge>
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex gap-1">
                          {product.isBestseller && <Badge className="bg-gold/20 text-amber-700 text-[10px] px-1.5 py-0.5">Best</Badge>}
                          {product.isNew && <Badge className="bg-sage/15 text-sage text-[10px] px-1.5 py-0.5">New</Badge>}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="inline-flex items-center justify-center h-7 w-7 rounded-lg hover:bg-muted transition-colors">
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem onClick={() => handleEdit(product)} className="text-sm">
                              <Edit2 className="h-3.5 w-3.5 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-sm"
                              onClick={() => window.open(`/product/${product.slug}`, "_blank")}
                            >
                              <Eye className="h-3.5 w-3.5 mr-2" /> View on Site
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteOne(product.id)}
                              className="text-red-600 text-sm"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredProducts.length === 0 && (
              <div className="text-center py-16">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">No products found</p>
                <Button
                  variant="outline" size="sm" className="mt-3"
                  onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setStockFilter("all"); }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.04 }}
            >
              <Card
                className={`border-0 shadow-sm bg-white hover:shadow-md transition-shadow cursor-pointer ${selectedIds.has(product.id) ? "ring-2 ring-terracotta" : ""}`}
                onClick={() => toggleSelect(product.id)}
              >
                <CardContent className="p-4">
                  <div className="h-28 w-full rounded-lg bg-muted overflow-hidden mb-3 relative border border-earth/10">
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]} alt={product.name}
                        fill className="object-cover" sizes="200px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-10 w-10 text-earth/30" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-walnut truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground mb-2 truncate">{product.origin}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-walnut">₹{product.variants[0]?.price}</span>
                    <Badge className={`${categoryColors[product.category] || "bg-gray-100"} border text-[10px]`}>
                      {categories.find((c) => c.id === product.category)?.name}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-muted-foreground">{product.rating || "—"}</span>
                    </div>
                    <Badge className={`text-[10px] ${product.variants[0]?.inStock ? "bg-sage/15 text-sage" : "bg-red-50 text-red-600"}`}>
                      {product.variants[0]?.inStock ? "In Stock" : "Out"}
                    </Badge>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm" variant="outline"
                      className="flex-1 h-7 text-xs border-earth/20"
                      onClick={(e) => { e.stopPropagation(); handleEdit(product); }}
                    >
                      <Edit2 className="h-3 w-3 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm" variant="ghost"
                      className="h-7 text-xs text-red-500 hover:bg-red-50"
                      onClick={(e) => { e.stopPropagation(); handleDeleteOne(product.id); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
