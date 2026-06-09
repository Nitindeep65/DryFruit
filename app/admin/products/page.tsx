"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Plus, Search, Filter, MoreHorizontal, Edit2, Trash2, Eye,
  Package, Star, CheckSquare, X, ArrowUpDown, Download, Upload,
  Grid3X3, List, ImagePlus, Loader2, RefreshCw,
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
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

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, deleteProducts, resetToSeed, fetchProducts, isLoading } = useProductStore();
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
    next.has(id) ? next.delete(id) : next.add(id);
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
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    if (!confirm("Delete this product?")) return;
    const ok = await deleteProduct(productId);
    if (ok) toast.success("Product deleted");
    else toast.error("Failed to delete product");
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.size} products?`)) return;
    await deleteProducts([...selectedIds]);
    toast.success(`Deleted ${selectedIds.size} products`);
    setSelectedIds(new Set());
    await fetchProducts();
  };

  return (
    <div className="space-y-5">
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
              if (confirm("Reload products from server?")) {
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

              <form onSubmit={handleSubmit} className="space-y-4 pt-1">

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
                            className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className="relative border-2 border-dashed border-earth/25 rounded-xl overflow-hidden cursor-pointer hover:border-terracotta/50 transition-colors"
                    style={{ minHeight: 100 }}
                  >
                    <div className="flex flex-col items-center justify-center h-24 gap-2 text-muted-foreground">
                      {uploading ? (
                        <Loader2 className="h-8 w-8 animate-spin text-terracotta" />
                      ) : (
                        <>
                          <ImagePlus className="h-7 w-7 text-earth/40" />
                          <p className="text-xs font-medium">Add image (click or drag)</p>
                        </>
                      )}
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFilePick}
                  />
                </div>

                {/* ── Name + Category ── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Product Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Kashmiri Mamra Almonds"
                      required className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category *</Label>
                    <Select value={formData.category} onValueChange={(v) => v && setFormData({ ...formData, category: v })}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* ── Descriptions ── */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Short Description</Label>
                  <Input
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief tagline shown on product cards"
                    className="h-9"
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
                    <Label className="text-xs font-semibold">Price (₹) *</Label>
                    <Input
                      type="number" value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="299" required className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Compare at (₹)</Label>
                    <Input
                      type="number" value={formData.compareAtPrice}
                      onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                      placeholder="399" className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Origin</Label>
                    <Input
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      placeholder="Kashmir, India" className="h-9"
                    />
                  </div>
                </div>

                {/* ── Weight ── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Weight / Volume</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number" value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        className="h-9"
                      />
                      <Select value={formData.weightUnit} onValueChange={(v) => v && setFormData({ ...formData, weightUnit: v })}>
                        <SelectTrigger className="w-20 h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="kg">kg</SelectItem>
                          <SelectItem value="ml">ml</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
            <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v ?? "all")}>
              <SelectTrigger className="w-40 h-9 text-sm">
                <Filter className="h-3.5 w-3.5 mr-1.5" /><SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={(v) => setStockFilter(v ?? "all")}>
              <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="Stock" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in">In Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as "name" | "price" | "rating")}>
              <SelectTrigger className="w-32 h-9 text-sm">
                <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" /><SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
              </SelectContent>
            </Select>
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
                      <input type="checkbox" className="rounded border-earth/30 cursor-pointer"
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
                        <input type="checkbox" className="rounded border-earth/30 cursor-pointer"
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
