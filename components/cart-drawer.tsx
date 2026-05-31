"use client";

import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight, Tag, Gift, Truck, Shield, ChevronRight, Sparkles } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/store";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_EMOJI: Record<string, string> = {
  nuts: "🥜",
  "dried-fruits": "🍇",
  seeds: "🌱",
  mixes: "🥗",
  "nut-butters": "🫙",
  "gift-boxes": "🎁",
};

const VALID_COUPONS: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  FIRST10: { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50:  { type: "flat",    value: 50, label: "₹50 flat discount" },
  HEALTH20:{ type: "percent", value: 20, label: "20% off health packs" },
};

const FREE_SHIPPING_THRESHOLD = 499;

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<null | { code: string; type: "percent" | "flat"; value: number; label: string }>(null);
  const [couponError, setCouponError] = useState("");
  const [couponInput, setCouponInput] = useState(false);

  const subtotal = getTotalPrice();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const discount = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;
  const total = subtotal + shipping - discount;
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const toFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;
  const freeShippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const found = VALID_COUPONS[code];
    if (found) {
      setAppliedCoupon({ code, ...found });
      setCouponError("");
      setCouponCode("");
      setCouponInput(false);
    } else {
      setCouponError("Invalid coupon code");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="right"
        className="w-full sm:w-[420px] p-0 flex flex-col bg-[#FAF8F5] border-l border-earth/10 max-w-full"
      >
        {/* Header */}
        <SheetHeader className="px-5 py-4 border-b border-earth/10 bg-white flex-shrink-0">
          <SheetTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-terracotta/10 flex items-center justify-center">
                <ShoppingBag className="h-4.5 w-4.5 text-terracotta" />
              </div>
              <div>
                <p className="text-base font-bold text-walnut leading-none">Your Cart</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </p>
              </div>
            </div>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <Trash2 className="h-3 w-3" /> Clear all
              </button>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Empty state */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <ShoppingBag className="h-9 w-9 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-bold text-walnut mb-1">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-[220px]">
              Add some delicious dry fruits to get started!
            </p>
            <Link href="/shop" onClick={() => setIsOpen(false)}>
              <Button className="bg-terracotta hover:bg-terracotta/90 rounded-xl gap-2">
                Browse Products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {/* Suggested categories */}
            <div className="mt-8 w-full">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Popular Categories</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Nuts", emoji: "🥜", href: "/shop?category=nuts" },
                  { label: "Fruits", emoji: "🍇", href: "/shop?category=dried-fruits" },
                  { label: "Seeds", emoji: "🌱", href: "/shop?category=seeds" },
                  { label: "Gifts", emoji: "🎁", href: "/shop?category=gift-boxes" },
                ].map(c => (
                  <Link key={c.href} href={c.href} onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-white border border-earth/10 hover:border-terracotta/30 hover:bg-terracotta/5 transition-all">
                    <span className="text-xl">{c.emoji}</span>
                    <span className="text-[10px] font-medium text-walnut">{c.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Free shipping progress bar */}
            <div className="px-5 py-3 bg-white border-b border-earth/8 flex-shrink-0">
              {toFreeShipping > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-xs text-muted-foreground">
                      Add <span className="font-semibold text-terracotta">₹{toFreeShipping}</span> more for free shipping
                    </p>
                    <Truck className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-terracotta to-gold rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${freeShippingProgress}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sage">
                  <Truck className="h-3.5 w-3.5" />
                  <p className="text-xs font-semibold">🎉 You've unlocked free shipping!</p>
                </div>
              )}
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={`${item.product.id}-${item.variant.id}`}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl p-3.5 border border-earth/8 shadow-sm"
                  >
                    <div className="flex gap-3">
                      {/* Emoji thumbnail */}
                      <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-cream to-muted flex items-center justify-center flex-shrink-0 border border-earth/10">
                        <span className="text-2xl">
                          {CATEGORY_EMOJI[item.product.category] ?? "🥜"}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-walnut leading-snug line-clamp-1">
                              {item.product.name}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {item.variant.weight}{item.variant.weightUnit} · {item.variant.grade}
                            </p>
                            {item.product.origin && (
                              <p className="text-[10px] text-earth mt-0.5">📍 {item.product.origin}</p>
                            )}
                          </div>
                          <button
                            onClick={() => removeItem(item.product.id, item.variant.id)}
                            className="h-6 w-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Price + qty row */}
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity - 1)}
                              className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold text-walnut">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity + 1)}
                              className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-walnut">
                              ₹{(item.variant.price * item.quantity).toLocaleString()}
                            </p>
                            {item.quantity > 1 && (
                              <p className="text-[10px] text-muted-foreground">
                                ₹{item.variant.price} each
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Continue shopping link */}
              <Link href="/shop" onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 py-3 text-xs font-medium text-terracotta hover:text-terracotta/80 transition-colors">
                <Sparkles className="h-3.5 w-3.5" />
                Continue Shopping
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 bg-white border-t border-earth/10 px-5 pt-4 pb-5 space-y-3">
              {/* Coupon */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3 py-2 bg-sage/10 rounded-xl border border-sage/20">
                  <div className="flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-sage" />
                    <div>
                      <p className="text-xs font-semibold text-sage">{appliedCoupon.code} applied</p>
                      <p className="text-[10px] text-muted-foreground">{appliedCoupon.label}</p>
                    </div>
                  </div>
                  <button onClick={removeCoupon} className="text-muted-foreground hover:text-red-500 transition-colors">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : couponInput ? (
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                      onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                      placeholder="Enter coupon code"
                      className="h-9 text-sm uppercase tracking-wider border-earth/20 focus:border-terracotta"
                    />
                    <Button size="sm" onClick={applyCoupon} className="h-9 bg-terracotta hover:bg-terracotta/90 px-4">
                      Apply
                    </Button>
                    <button onClick={() => { setCouponInput(false); setCouponError(""); setCouponCode(""); }}
                      className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {couponError && <p className="text-xs text-red-500">{couponError}</p>}
                  <p className="text-[10px] text-muted-foreground">Try: FIRST10 · SAVE50 · HEALTH20</p>
                </div>
              ) : (
                <button
                  onClick={() => setCouponInput(true)}
                  className="flex items-center gap-2 text-xs font-medium text-terracotta hover:text-terracotta/80 transition-colors"
                >
                  <Tag className="h-3.5 w-3.5" />
                  Have a coupon code?
                </button>
              )}

              {/* Price breakdown */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="text-walnut font-medium">₹{subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sage">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-medium">−₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "text-sage font-medium" : "text-walnut font-medium"}>
                    {shipping === 0 ? "FREE" : `₹${shipping}`}
                  </span>
                </div>
              </div>

              <Separator className="bg-earth/10" />

              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-walnut">Total</span>
                <div className="text-right">
                  <span className="text-xl font-bold text-walnut">₹{total.toLocaleString()}</span>
                  {discount > 0 && (
                    <p className="text-[10px] text-sage">You save ₹{discount}</p>
                  )}
                </div>
              </div>

              {/* CTA */}
              <Link href="/checkout" onClick={() => setIsOpen(false)}>
                <Button className="w-full bg-terracotta hover:bg-terracotta/85 text-white h-13 text-base font-bold rounded-2xl shadow-lg shadow-terracotta/25 hover:shadow-terracotta/40 hover:scale-[1.01] transition-all duration-200 gap-2">
                  Proceed to Checkout · ₹{total.toLocaleString()}
                  <ArrowRight className="h-4.5 w-4.5" />
                </Button>
              </Link>
              <p className="text-center text-[10px] text-muted-foreground">
                🔒 Secure checkout · Razorpay encrypted
              </p>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { icon: Shield, label: "Secure Pay" },
                  { icon: Truck,  label: "Fast Delivery" },
                  { icon: Gift,   label: "Gift Wrap" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1 py-2 rounded-xl bg-muted/50">
                    <Icon className="h-3.5 w-3.5 text-earth" />
                    <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
