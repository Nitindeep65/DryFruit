"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, Search, Filter, MoreHorizontal, Edit2, Trash2, Eye,
  Package, Star, TrendingUp, AlertCircle, CheckSquare, X,
  ArrowUpDown, Download, Upload, Grid3X3, List
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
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
import { products as initialProducts, categories, goals } from "@/lib/data";
import { Product } from "@/lib/data";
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
  inStock: true, isBestseller: false, isNew: false, goals: [] as string[],
};

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [formData, setFormData] = useState(emptyForm);
  const [sortBy, setSortBy] = useState<"name" | "price" | "rating">("name");

  const filteredProducts = products
    .filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.origin.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesStock = stockFilter === "all" ||
        (stockFilter === "in" && p.variants.some(v => v.inStock)) ||
        (stockFilter === "out" && p.variants.every(v => !v.inStock));
      return matchesSearch && matchesCategory && matchesStock;
    })
    .sort((a, b) => {
      if (sortBy === "price") return (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0);
      if (sortBy === "rating") return b.rating - a.rating;
      return a.name.localeCompare(b.name);
    });

  const stats = {
    total: products.length,
    inStock: products.filter(p => p.variants.some(v => v.inStock)).length,
    outOfStock: products.filter(p => p.variants.every(v => !v.inStock)).length,
    bestsellers: products.filter(p => p.isBestseller).length,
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
      setSelectedIds(new Set(filteredProducts.map(p => p.id)));
    }
  };

  const handleBulkDelete = () => {
    setProducts(products.filter(p => !selectedIds.has(p.id)));
    toast.success(`Deleted ${selectedIds.size} products`);
    setSelectedIds(new Set());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? {
        ...p, name: formData.name, description: formData.description,
        shortDescription: formData.shortDescription, category: formData.category as any,
        origin: formData.origin, isBestseller: formData.isBestseller,
        isNew: formData.isNew, goals: formData.goals as any,
      } : p));
      toast.success("Product updated successfully");
    } else {
      const newProduct: Product = {
        id: `product-${Date.now()}`, name: formData.name,
        slug: formData.name.toLowerCase().replace(/\s+/g, "-"),
        description: formData.description, shortDescription: formData.shortDescription,
        category: formData.category as any, goals: formData.goals as any, images: [],
        variants: [{
          id: `variant-${Date.now()}`, weight: parseInt(formData.weight),
          weightUnit: formData.weightUnit as any, grade: "premium",
          price: parseInt(formData.price) || 0,
          compareAtPrice: formData.compareAtPrice ? parseInt(formData.compareAtPrice) : undefined,
          sku: `SKU-${Date.now()}`, inStock: formData.inStock,
        }],
        nutritionFacts: { servingSize: "30g", calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 },
        ingredients: [], allergens: [], origin: formData.origin, certifications: [],
        rating: 0, reviewCount: 0, tags: [], isBestseller: formData.isBestseller,
        isNew: formData.isNew, pairsWith: [],
      };
      setProducts([newProduct, ...products]);
      toast.success("Product added successfully");
    }
    setIsAddDialogOpen(false);
    setEditingProduct(null);
    setFormData(emptyForm);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name, description: product.description,
      shortDescription: product.shortDescription, category: product.category,
      origin: product.origin, price: product.variants[0]?.price.toString() || "",
      compareAtPrice: product.variants[0]?.compareAtPrice?.toString() || "",
      weight: product.variants[0]?.weight.toString() || "250",
      weightUnit: product.variants[0]?.weightUnit || "g",
      inStock: product.variants[0]?.inStock ?? true,
      isBestseller: product.isBestseller ?? false,
      isNew: product.isNew ?? false, goals: product.goals,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
    toast.success("Product deleted");
  };

  const handleToggleStock = (productId: string) => {
    setProducts(products.map(p => p.id === productId ? {
      ...p, variants: p.variants.map(v => ({ ...v, inStock: !v.inStock }))
    } : p));
    toast.success("Stock status updated");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your product catalog · {products.length} total</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm">
            <Upload className="h-3.5 w-3.5" />
            Import
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) { setEditingProduct(null); setFormData(emptyForm); }
          }}>
            <DialogTrigger className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta/90 text-white text-sm font-medium h-9 px-3 rounded-lg transition-colors">
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-walnut">{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Product Name *</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g., Premium Almonds" required className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category *</Label>
                    <Select value={formData.category} onValueChange={(v) => v && setFormData({...formData, category: v})}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Short Description</Label>
                  <Input value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} placeholder="Brief description for product cards" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Full Description</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Detailed product description" rows={3} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Price (₹) *</Label>
                    <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} placeholder="299" required className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Compare at Price</Label>
                    <Input type="number" value={formData.compareAtPrice} onChange={(e) => setFormData({...formData, compareAtPrice: e.target.value})} placeholder="399" className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Origin</Label>
                    <Input value={formData.origin} onChange={(e) => setFormData({...formData, origin: e.target.value})} placeholder="California, USA" className="h-9" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Weight</Label>
                    <div className="flex gap-2">
                      <Input type="number" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} className="h-9" />
                      <Select value={formData.weightUnit} onValueChange={(v) => v && setFormData({...formData, weightUnit: v})}>
                        <SelectTrigger className="w-20 h-9"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="g">g</SelectItem><SelectItem value="kg">kg</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 pt-1">
                  {[
                    { key: "inStock", label: "In Stock" },
                    { key: "isBestseller", label: "Bestseller" },
                    { key: "isNew", label: "New Arrival" },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center gap-2">
                      <Switch
                        checked={formData[key as keyof typeof formData] as boolean}
                        onCheckedChange={(v) => setFormData({...formData, [key]: v})}
                      />
                      <Label className="text-sm cursor-pointer">{label}</Label>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="submit" className="bg-terracotta hover:bg-terracotta/90 h-9">
                    {editingProduct ? "Update Product" : "Add Product"}
                  </Button>
                  <Button type="button" variant="outline" className="h-9" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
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
        ].map(s => (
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
              <Input placeholder="Search products, origin..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 text-sm" />
            </div>
            <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v ?? "all")}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <Filter className="h-3.5 w-3.5 mr-1.5" /><SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={(v) => setStockFilter(v ?? "all")}>
              <SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue placeholder="Stock" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in">In Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
              <SelectTrigger className="w-[130px] h-9 text-sm">
                <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" /><SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
              <button onClick={() => setViewMode("table")} className={`p-1.5 rounded ${viewMode === "table" ? "bg-white shadow-sm" : "text-muted-foreground"}`}><List className="h-4 w-4" /></button>
              <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded ${viewMode === "grid" ? "bg-white shadow-sm" : "text-muted-foreground"}`}><Grid3X3 className="h-4 w-4" /></button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-3 bg-walnut text-white rounded-xl shadow-lg">
            <CheckSquare className="h-4 w-4 text-cream/70" />
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <div className="flex items-center gap-2 ml-auto">
              <Button size="sm" variant="ghost" className="text-cream/80 hover:text-white hover:bg-white/10 h-7 text-xs" onClick={handleBulkDelete}>
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
              </Button>
              <Button size="sm" variant="ghost" className="text-cream/80 hover:text-white hover:bg-white/10 h-7 text-xs" onClick={() => setSelectedIds(new Set())}>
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
                        onChange={toggleSelectAll} />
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
                    <motion.tr key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className={`border-b border-earth/5 last:border-0 hover:bg-muted/20 transition-colors ${selectedIds.has(product.id) ? "bg-terracotta/5" : ""}`}>
                      <td className="py-3 px-4">
                        <input type="checkbox" className="rounded border-earth/30 cursor-pointer"
                          checked={selectedIds.has(product.id)} onChange={() => toggleSelect(product.id)} />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-cream to-muted flex items-center justify-center flex-shrink-0 border border-earth/10">
                            <Package className="h-5 w-5 text-earth/60" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-walnut">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.origin}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge className={`${categoryColors[product.category] || "bg-gray-100"} border text-xs font-medium`}>
                          {categories.find(c => c.id === product.category)?.name || product.category}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <div>
                          <p className="text-sm font-bold text-walnut">₹{product.variants[0]?.price}</p>
                          {product.variants[0]?.compareAtPrice && (
                            <p className="text-xs text-muted-foreground line-through">₹{product.variants[0].compareAtPrice}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-semibold text-walnut">{product.rating}</span>
                          <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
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
                            <DropdownMenuItem className="text-sm">
                              <Eye className="h-3.5 w-3.5 mr-2" /> View on Site
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(product.id)} className="text-red-600 text-sm">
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
                <Button variant="outline" size="sm" className="mt-3" onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setStockFilter("all"); }}>
                  Clear Filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product, index) => (
            <motion.div key={product.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.04 }}>
              <Card className={`border-0 shadow-sm bg-white hover:shadow-md transition-shadow cursor-pointer ${selectedIds.has(product.id) ? "ring-2 ring-terracotta" : ""}`}
                onClick={() => toggleSelect(product.id)}>
                <CardContent className="p-4">
                  <div className="h-24 w-full rounded-lg bg-gradient-to-br from-cream to-muted flex items-center justify-center mb-3 border border-earth/10">
                    <Package className="h-10 w-10 text-earth/40" />
                  </div>
                  <p className="text-sm font-semibold text-walnut truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground mb-2">{product.origin}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-walnut">₹{product.variants[0]?.price}</span>
                    <Badge className={`${categoryColors[product.category] || "bg-gray-100"} border text-[10px]`}>
                      {categories.find(c => c.id === product.category)?.name}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-muted-foreground">{product.rating}</span>
                    </div>
                    <Badge className={`text-[10px] ${product.variants[0]?.inStock ? "bg-sage/15 text-sage" : "bg-red-50 text-red-600"}`}>
                      {product.variants[0]?.inStock ? "In Stock" : "Out"}
                    </Badge>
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
