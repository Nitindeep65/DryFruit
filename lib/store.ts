"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, ProductVariant } from "./data";
import { convertDBProduct } from "./product-conversion";
import { unitPrice } from "./pricing";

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

}));

/** Products for shoppers. One without a pack size has no price, so only the admin area shows it. */
export function useShopProducts() {
  const products = useProductStore((state) => state.products);
  return useMemo(() => products.filter((product) => product.variants.length > 0), [products]);
}

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  subscriptionInterval?: "monthly" | null;
}

interface CartStore {
  items: CartItem[];
  /** Entered in the cart. It belongs to this cart: the next one starts without it. */
  couponCode: string | null;
  setCouponCode: (code: string | null) => void;
  /** Opens the cart, unless `open` is false because the page itself shows what happened. */
  addItem: (product: Product, variant: ProductVariant, quantity?: number, subscriptionInterval?: "monthly" | null, open?: boolean) => void;
  removeItem: (productId: string, variantId: string, subscriptionInterval?: "monthly" | null) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number, subscriptionInterval?: "monthly" | null) => void;
  clearCart: () => void;
  /** Brings saved cart lines up to date with the shop. Drops lines that can no longer be bought. */
  syncWithProducts: (products: Product[]) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

/** The checkout, with the coupon of the cart. The checkout looks again whether the coupon is allowed. */
export const checkoutPath = (couponCode: string | null) => (couponCode ? `/checkout?coupon=${encodeURIComponent(couponCode)}` : "/checkout");

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      setCouponCode: (couponCode) => set({ couponCode }),
      isOpen: false,

      addItem: (product, variant, quantity = 1, subscriptionInterval = null, open = true) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id && 
                      item.variant.id === variant.id && 
                      (item.subscriptionInterval || null) === subscriptionInterval
          );

          if (existingItem) {
            return {
              isOpen: open || state.isOpen,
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
            isOpen: open || state.isOpen,
            items: [...state.items, { product, variant, quantity, subscriptionInterval }],
            couponCode: state.items.length > 0 ? state.couponCode : null,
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

      clearCart: () => set({ items: [], couponCode: null }),

      syncWithProducts: (products) => {
        set((state) => {
          const items: CartItem[] = [];
          for (const item of state.items) {
            const product = products.find((p) => p.slug === item.product.slug);
            // Same matching as the server: SKU first, then pack size.
            const bySize = product?.variants.filter(
              (v) => v.weight === item.variant.weight && v.weightUnit === item.variant.weightUnit
            );
            const variant =
              product?.variants.find((v) => v.sku === item.variant.sku) ??
              (bySize?.length === 1 ? bySize[0] : undefined);
            if (!product || !variant?.inStock) continue;
            // Two old lines can turn out to be the same pack.
            const same = items.find(
              (other) =>
                other.product.id === product.id &&
                other.variant.id === variant.id &&
                (other.subscriptionInterval || null) === (item.subscriptionInterval || null)
            );
            if (same) same.quantity += item.quantity;
            else items.push({ ...item, product, variant });
          }
          return { items };
        });
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => {
            return total + unitPrice(item.variant.price, item.subscriptionInterval) * item.quantity;
          },
          0
        );
      },

      setIsOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: "cart-storage",
      partialize: ({ items }) => ({ items }),
    }
  )
);

// Tabs share one cart, so goods that were paid for in one tab also leave the others.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "cart-storage") useCart.persist?.rehydrate();
  });
}
