"use client";

import {
  X, Plus, Minus, ShoppingBag, Trash2, ArrowRight,
  Tag, Gift, Truck, Shield, ChevronRight, Sparkles,
  Package, Check,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/store";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_EMOJI: Record<string, string> = {
  nuts: "🥜", "dried-fruits": "🍇", seeds: "🌱",
  mixes: "🥗", "nut-butters": "🫙", "gift-boxes": "🎁",
};

const VALID_COUPONS: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  FIRST10:  { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50:   { type: "flat",    value: 50, label: "₹50 flat discount" },
  HEALTH20: { type: "percent", value: 20, label: "20% off health packs" },
};

const FREE_SHIPPING_THRESHOLD = 499;

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart();

  const [couponCode, setCouponCode]     = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<null | { code: string; type: "percent" | "flat"; value: number; label: string }>(null);
  const [couponError, setCouponError]   = useState("");
  const [couponInput, setCouponInput]   = useState(false);
  const [couponSuccess, setCouponSuccess] = useState(false);

  const subtotal        = getTotalPrice();
  const shipping        = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const discount        = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;
  const total           = subtotal + shipping - discount;
  const totalItems      = items.reduce((a, i) => a + i.quantity, 0);
  const toFreeShipping  = FREE_SHIPPING_THRESHOLD - subtotal;
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const found = VALID_COUPONS[code];
    if (found) {
      setAppliedCoupon({ code, ...found });
      setCouponError("");
      setCouponCode("");
      setCouponInput(false);
      setCouponSuccess(true);
      setTimeout(() => setCouponSuccess(false), 2000);
    } else {
      setCouponError("Invalid coupon code. Try FIRST10");
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col bg-[#FAF8F5] border-l border-earth/10 max-w-full">

        {/* ── Header ── */}
        <SheetHeader className="shrink-0 px-5 pt-5 pb-4 bg-white border-b border-earth/8">
          <SheetTitle className="sr-only">Your Cart</SheetTitle>
          <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-terracotta/15 to-terracotta/5 border border-terracotta/15 flex items-center justify-center">
                  <ShoppingBag className="h-5 w-5 text-terracotta" />
                </div>
                <div>
                  <p className="text-base font-black text-walnut leading-none">Your Cart</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-normal">
                    {totalItems > 0 ? `${totalItems} item${totalItems !== 1 ? "s" : ""}` : "Empty"}
                  </p>
                </div>
              </div>
              {items.length > 0 && (
                <button onClick={clearCart}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500 transition-colors py-1.5 px-2.5 rounded-lg hover:bg-red-50">
                  <Trash2 className="h-3 w-3" /> Clear
                </button>
              )}
            </div>
        </SheetHeader>

        {/* ── Empty state ── */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="h-24 w-24 rounded-3xl bg-gradient-to-br from-terracotta/10 to-gold/10 border border-earth/10 flex items-center justify-center mb-5"
            >
              <ShoppingBag className="h-10 w-10 text-terracotta/40" />
            </motion.div>
            <h3 className="text-lg font-black text-walnut mb-1">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-[200px] leading-relaxed">
              Discover premium Kashmiri dry fruits to fill it up!
            </p>
            <Link href="/shop" onClick={() => setIsOpen(false)}>
              <Button className="bg-terracotta hover:bg-terracotta/90 rounded-xl gap-2 h-11 px-7 font-bold shadow-md shadow-terracotta/20">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <div className="mt-8 w-full">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Popular Categories</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Nuts",   emoji: "🥜", href: "/shop?category=nuts" },
                  { label: "Fruits", emoji: "🍇", href: "/shop?category=dried-fruits" },
                  { label: "Seeds",  emoji: "🌱", href: "/shop?category=seeds" },
                  { label: "Gifts",  emoji: "🎁", href: "/shop?category=gift-boxes" },
                ].map(c => (
                  <Link key={c.href} href={c.href} onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl bg-white border border-earth/10 hover:border-terracotta/30 hover:bg-terracotta/5 transition-all">
                    <span className="text-xl">{c.emoji}</span>
                    <span className="text-[10px] font-semibold text-walnut">{c.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* ── Shipping progress ── */}
            <div className="shrink-0 px-5 py-3 bg-white border-b border-earth/8">
              {toFreeShipping > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Add <span className="font-bold text-terracotta">₹{toFreeShipping}</span> for free shipping</span>
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground">{Math.round(shippingProgress)}%</span>
                  </div>
                  <div className="h-1.5 bg-earth/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-terracotta to-amber-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${shippingProgress}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-sage"
                >
                  <div className="h-5 w-5 rounded-full bg-sage/15 flex items-center justify-center">
                    <Check className="h-3 w-3" />
                  </div>
                  <p className="text-xs font-bold">You unlocked free shipping! 🎉</p>
                </motion.div>
              )}
            </div>

            {/* ── Items ── */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
              <AnimatePresence initial={false}>
                {items.map(item => (
                  <motion.div
                    key={`${item.product.id}-${item.variant.id}`}
                    layout
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.22 }}
                    className="bg-white rounded-2xl p-3.5 border border-earth/8 shadow-sm"
                  >
                    <div className="flex gap-3">
                      {/* Thumbnail */}
                      <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-cream to-muted/50 flex items-center justify-center shrink-0 border border-earth/8 overflow-hidden">
                        {item.product.images?.[0] ? (
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            width={64} height={64}
                            className="w-full h-full object-cover"
                            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
                        ) : (
                          <span className="text-2xl">{CATEGORY_EMOJI[item.product.category] ?? "🥜"}</span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-walnut leading-tight line-clamp-1">{item.product.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] text-muted-foreground">{item.variant.weight}{item.variant.weightUnit}</span>
                              {item.variant.grade && (
                                <span className="text-[10px] font-semibold text-terracotta bg-terracotta/8 px-1.5 py-0.5 rounded-full">{item.variant.grade}</span>
                              )}
                            </div>
                            {item.product.origin && (
                              <p className="text-[10px] text-earth/60 mt-0.5">📍 {item.product.origin}</p>
                            )}
                          </div>
                          <button
                            onClick={() => removeItem(item.product.id, item.variant.id)}
                            className="h-6 w-6 rounded-lg flex items-center justify-center text-muted-foreground/50 hover:text-red-500 hover:bg-red-50 transition-all shrink-0 mt-0.5"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Qty + price */}
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center gap-1 bg-muted/70 rounded-lg p-0.5">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity - 1)}
                              className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-sm font-black text-walnut">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity + 1)}
                              className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-walnut">₹{(item.variant.price * item.quantity).toLocaleString()}</p>
                            {item.quantity > 1 && (
                              <p className="text-[10px] text-muted-foreground">₹{item.variant.price} each</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <Link href="/shop" onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-terracotta hover:text-terracotta/80 transition-colors">
                <Sparkles className="h-3 w-3" /> Continue Shopping <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {/* ── Footer ── */}
            <div className="shrink-0 bg-white border-t border-earth/8 px-5 pt-4 pb-5 space-y-3.5">
              {/* Coupon */}
              <AnimatePresence mode="wait">
                {appliedCoupon ? (
                  <motion.div key="applied" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-sage/10 rounded-xl border border-sage/20">
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-sage" />
                      <div>
                        <p className="text-xs font-bold text-sage">{appliedCoupon.code} applied!</p>
                        <p className="text-[10px] text-muted-foreground">{appliedCoupon.label}</p>
                      </div>
                    </div>
                    <button onClick={() => setAppliedCoupon(null)} className="text-muted-foreground hover:text-red-500 transition-colors">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ) : couponInput ? (
                  <motion.div key="input" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-1.5">
                    <div className="flex gap-2">
                      <Input
                        value={couponCode}
                        onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                        onKeyDown={e => e.key === "Enter" && applyCoupon()}
                        placeholder="FIRST10 · SAVE50 · HEALTH20"
                        className="h-9 text-xs uppercase tracking-wider border-earth/20 focus:border-terracotta"
                        autoFocus
                      />
                      <Button size="sm" onClick={applyCoupon} className="h-9 bg-terracotta hover:bg-terracotta/90 px-4 text-xs font-bold shrink-0">Apply</Button>
                      <button onClick={() => { setCouponInput(false); setCouponError(""); setCouponCode(""); }}
                        className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground shrink-0">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {couponError && <p className="text-xs text-red-500">{couponError}</p>}
                  </motion.div>
                ) : (
                  <motion.button key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={() => setCouponInput(true)}
                    className="flex items-center gap-2 text-xs font-semibold text-terracotta hover:text-terracotta/80 transition-colors py-1">
                    <Tag className="h-3.5 w-3.5" /> Have a coupon code?
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Price breakdown */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="font-semibold text-walnut">₹{subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sage font-semibold">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>−₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "text-sage font-bold" : "font-semibold text-walnut"}>
                    {shipping === 0 ? "🎉 Free" : `₹${shipping}`}
                  </span>
                </div>
              </div>

              <Separator className="bg-earth/8" />

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-walnut">Total</p>
                  <p className="text-[10px] text-muted-foreground">Incl. all taxes</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-walnut">₹{total.toLocaleString()}</p>
                  {discount > 0 && <p className="text-[10px] text-sage font-semibold">You save ₹{discount}</p>}
                </div>
              </div>

              {/* Checkout CTA */}
              <Link href="/checkout" onClick={() => setIsOpen(false)}>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button className="w-full bg-terracotta hover:bg-terracotta/90 text-white h-12 text-sm font-black rounded-2xl shadow-lg shadow-terracotta/25 gap-2">
                    Checkout · ₹{total.toLocaleString()} <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>

              {/* Security note */}
              <p className="text-center text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                <Shield className="h-3 w-3" /> 256-bit SSL · Powered by Razorpay
              </p>

              {/* Trust pills */}
              <div className="flex gap-2">
                {[
                  { icon: Shield, label: "Secure Pay" },
                  { icon: Truck,  label: "Fast Dispatch" },
                  { icon: Gift,   label: "Gift Wrap" },
                  { icon: Package, label: "Easy Returns" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex-1 flex flex-col items-center gap-1 py-2 rounded-xl bg-muted/40 border border-earth/8">
                    <Icon className="h-3.5 w-3.5 text-terracotta" />
                    <span className="text-[9px] font-semibold text-muted-foreground text-center">{label}</span>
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
