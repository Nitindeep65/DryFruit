"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, ProductVariant, Goal, products as seedProducts } from "./data";
import { convertDBProduct, DBProduct } from "./product-conversion";

// ─── Database Product Type (from API) ─────────────────────────────────────────

// ─── Product Store ────────────────────────────────────────────────────────────

interface ProductStore {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<boolean>;
  addProduct: (product: Product) => Promise<boolean>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  deleteProducts: (ids: string[]) => Promise<boolean>;
  resetToSeed: () => void;
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      
      if (data.success && data.products) {
        const converted = data.products.map(convertDBProduct);
        set({ products: converted, isLoading: false, error: null });
        return true;
      }
      set({ isLoading: false, error: data.error || "Failed to load products" });
      return false;
    } catch (err) {
      console.error("Failed to fetch products:", err);
      set({ isLoading: false, error: "Failed to load products" });
      return false;
    }
  },

  addProduct: async (product) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: product.slug,
          name: product.name,
          shortDescription: product.shortDescription,
          description: product.description,
          category: product.category,
          origin: product.origin,
          images: product.images,
          isBestseller: product.isBestseller,
          isNew: product.isNew,
          nutritionFacts: product.nutritionFacts,
          ingredients: product.ingredients,
          allergens: product.allergens,
          certifications: product.certifications,
          goals: product.goals,
          rating: product.rating.toString(),
          reviewCount: product.reviewCount,
          tags: product.tags,
          pairsWith: product.pairsWith,
          variants: product.variants.map((v) => ({
            sku: v.sku,
            weight: v.weight,
            weightUnit: v.weightUnit,
            grade: v.grade,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            inStock: v.inStock,
          })),
        }),
      });
      
      const data = await res.json();
      if (data.success) {
        await get().fetchProducts();
        return true;
      }
      set({ error: data.error || "Failed to add product" });
      return false;
    } catch (err) {
      console.error("Failed to add product:", err);
      set({ error: "Failed to add product" });
      return false;
    }
  },

  updateProduct: async (id, updates) => {
    try {
      const product = get().products.find((p) => p.id === id);
      if (!product) return false;
      
      const res = await fetch(`/api/products/${product.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updates,
          variants: updates.variants?.map((v) => ({
            sku: v.sku,
            weight: v.weight,
            weightUnit: v.weightUnit,
            grade: v.grade,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            inStock: v.inStock,
          })),
        }),
      });
      
      const data = await res.json();
      if (data.success) {
        await get().fetchProducts(); // Refresh list
        return true;
      }
      set({ error: data.error || "Failed to update product" });
      return false;
    } catch (err) {
      console.error("Failed to update product:", err);
      set({ error: "Failed to update product" });
      return false;
    }
  },

  deleteProduct: async (id) => {
    try {
      const product = get().products.find((p) => p.id === id);
      if (!product) return false;
      
      const res = await fetch(`/api/products/${product.slug}`, {
        method: "DELETE",
      });
      
      const data = await res.json();
      if (data.success) {
        await get().fetchProducts(); // Refresh list
        return true;
      }
      set({ error: data.error || "Failed to delete product" });
      return false;
    } catch (err) {
      console.error("Failed to delete product:", err);
      set({ error: "Failed to delete product" });
      return false;
    }
  },

  deleteProducts: async (ids) => {
    for (const id of ids) {
      await get().deleteProduct(id);
    }
    return true;
  },

  resetToSeed: () => {},
}));

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  subscriptionInterval?: "monthly" | null;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, variant: ProductVariant, quantity?: number, subscriptionInterval?: "monthly" | null) => void;
  removeItem: (productId: string, variantId: string, subscriptionInterval?: "monthly" | null) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number, subscriptionInterval?: "monthly" | null) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product, variant, quantity = 1, subscriptionInterval = null) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id && 
                      item.variant.id === variant.id && 
                      (item.subscriptionInterval || null) === subscriptionInterval
          );

          if (existingItem) {
            return {
              isOpen: true,
              items: state.items.map((item) =>
                item.product.id === product.id && 
                item.variant.id === variant.id && 
                (item.subscriptionInterval || null) === subscriptionInterval
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            isOpen: true,
            items: [...state.items, { product, variant, quantity, subscriptionInterval }],
          };
        });
      },

      removeItem: (productId, variantId, subscriptionInterval = null) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && 
                        item.variant.id === variantId && 
                        (item.subscriptionInterval || null) === subscriptionInterval)
          ),
        }));
      },

      updateQuantity: (productId, variantId, quantity, subscriptionInterval = null) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantId, subscriptionInterval);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && 
            item.variant.id === variantId && 
            (item.subscriptionInterval || null) === subscriptionInterval
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => {
            const itemPrice = item.subscriptionInterval ? Math.round(item.variant.price * 0.9) : item.variant.price;
            return total + itemPrice * item.quantity;
          },
          0
        );
      },

      setIsOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: "cart-storage",
    }
  )
);
