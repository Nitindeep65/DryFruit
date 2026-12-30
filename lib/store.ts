"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, ProductVariant } from "./data";
import { convertDBProduct } from "./product-conversion";
import { unitPrice } from "./pricing";
import { countStep } from "./count";
import type { AppliedCoupon } from "./coupons";

// ─── Product Store ────────────────────────────────────────────────────────────

interface ProductStore {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<boolean>;
}

export const useProductStore = create<ProductStore>((set) => ({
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
  coupon: AppliedCoupon | null;
  setCoupon: (coupon: AppliedCoupon | null) => void;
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
export const checkoutPath = (coupon: { code: string } | null) => (coupon ? `/checkout?coupon=${encodeURIComponent(coupon.code)}` : "/checkout");

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      setCoupon: (coupon) => set({ coupon }),
      isOpen: false,

      addItem: (product, variant, quantity = 1, subscriptionInterval = null, open = true) => {
        countStep("cart");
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
            coupon: state.items.length > 0 ? state.coupon : null,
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

      clearCart: () => set({ items: [], coupon: null }),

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
