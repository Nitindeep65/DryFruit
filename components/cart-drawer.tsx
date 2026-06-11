"use client";

import {
  X, Plus, Minus, ShoppingBag, Trash2, ArrowRight,
  Tag, Gift, Truck, Shield, ChevronRight, Sparkles,
  Package, Check, Star, MapPin, Zap,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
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
  VALLEY10: { type: "percent", value: 10, label: "10% off on ₹999+" },
  FIRST10:  { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50:   { type: "flat",    value: 50, label: "₹50 flat discount" },
  HEALTH20: { type: "percent", value: 20, label: "20% off health packs" },
};

const FREE_SHIPPING_THRESHOLD = 499;

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart();

  const [couponCode, setCouponCode]       = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<null | { code: string; type: "percent" | "flat"; value: number; label: string }>(null);
  const [couponError, setCouponError]     = useState("");
  const [couponInput, setCouponInput]     = useState(false);

  const subtotal       = getTotalPrice();
  const shipping       = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const discount       = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;
  const total          = subtotal + shipping - discount;
  const totalItems     = items.reduce((a, i) => a + i.quantity, 0);
  const toFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;
  const freeShipping   = subtotal >= FREE_SHIPPING_THRESHOLD;
  const DISCOUNT_THRESHOLD = 999;
  const discountUnlocked = subtotal >= DISCOUNT_THRESHOLD;
  const toDiscount = DISCOUNT_THRESHOLD - subtotal;

  let progressText = "";
  let progress = 0;

  if (!freeShipping) {
    progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
    progressText = `Add ₹${toFreeShipping} more for FREE SHIPPING`;
  } else if (!discountUnlocked) {
    progress = Math.min(((subtotal - FREE_SHIPPING_THRESHOLD) / (DISCOUNT_THRESHOLD - FREE_SHIPPING_THRESHOLD)) * 100, 100);
    progressText = `FREE SHIPPING unlocked! Add ₹${toDiscount} more for 10% OFF (code VALLEY10)`;
  } else {
    progress = 100;
    progressText = "FREE SHIPPING & 10% OFF unlocked! Use code VALLEY10 🎉";
  }

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const found = VALID_COUPONS[code];
    if (found) {
      if (code === "VALLEY10" && subtotal < 999) {
        setCouponError("VALLEY10 requires a minimum purchase of ₹999");
        return;
      }
      setAppliedCoupon({ code, ...found });
      setCouponError(""); setCouponCode(""); setCouponInput(false);
    } else {
      setCouponError("Invalid code. Try VALLEY10, FIRST10, SAVE50 or HEALTH20");
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="right"
        className="w-full sm:w-[420px] p-0 flex flex-col border-l border-earth/10 max-w-full overflow-hidden"
        style={{ background: "#F7F4F0" }}
      >
        <SheetTitle className="sr-only">Your Cart</SheetTitle>
        <SheetHeader className="p-0 shrink-0">
          {/* ── Premium Header ── */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a00] via-walnut to-[#3d1800]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(193,127,89,0.35)_0%,transparent_65%)]" />
            {/* Shimmer */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
              animate={{ x: ["-130%", "230%"] }}
              transition={{ duration: 4, repeat: Infinity, repeatDelay: 6, ease: "linear" }}
            />
            <div className="relative flex items-center justify-between px-5 pt-5 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center backdrop-blur-sm shadow-lg shadow-black/20">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white tracking-tight leading-none">Your Cart</h2>
                  <p className="text-[11px] text-white/55 mt-0.5 font-medium">
                    {totalItems > 0 ? `${totalItems} item${totalItems !== 1 ? "s" : ""} added` : "Nothing here yet"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="flex items-center gap-1 text-[11px] font-semibold text-white/50 hover:text-red-400 bg-white/8 hover:bg-red-500/15 border border-white/10 hover:border-red-400/30 transition-all py-1.5 px-2.5 rounded-xl"
                  >
                    <Trash2 className="h-3 w-3" /> Clear
                  </button>
                )}
                {/* Item count badge */}
                {totalItems > 0 && (
                  <motion.div
                    key={totalItems}
                    initial={{ scale: 1.4 }}
                    animate={{ scale: 1 }}
                    className="h-7 min-w-7 rounded-full bg-terracotta border-2 border-terracotta/60 flex items-center justify-center px-2"
                  >
                    <span className="text-[11px] font-black text-white">{totalItems}</span>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* ── Empty State ── */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", duration: 0.55 }}
              className="relative mb-6"
            >
              <div className="h-28 w-28 rounded-3xl bg-gradient-to-br from-terracotta/12 to-amber-100/60 border border-earth/12 flex items-center justify-center shadow-xl shadow-terracotta/8">
                <ShoppingBag className="h-12 w-12 text-terracotta/35" />
              </div>
              <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-xl bg-cream border border-earth/15 flex items-center justify-center text-lg shadow-sm">
                🥜
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <h3 className="text-xl font-black text-walnut mb-1">Your cart is empty</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-[200px] leading-relaxed mx-auto">
                Discover premium Kashmiri dry fruits & fill it up!
              </p>
              <Link href="/shop" onClick={() => setIsOpen(false)}>
                <Button className="bg-terracotta hover:bg-terracotta/90 rounded-2xl gap-2 h-12 px-8 font-bold shadow-lg shadow-terracotta/25 text-sm">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>

            {/* Category grid */}
            <div className="mt-8 w-full">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Browse Categories</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Nuts",   emoji: "🥜", href: "/shop?category=nuts" },
                  { label: "Fruits", emoji: "🍇", href: "/shop?category=dried-fruits" },
                  { label: "Seeds",  emoji: "🌱", href: "/shop?category=seeds" },
                  { label: "Gifts",  emoji: "🎁", href: "/shop?category=gift-boxes" },
                ].map(c => (
                  <Link key={c.href} href={c.href} onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-earth/10 hover:border-terracotta/30 hover:bg-terracotta/5 hover:shadow-sm transition-all group">
                    <span className="text-xl group-hover:scale-110 transition-transform">{c.emoji}</span>
                    <span className="text-[10px] font-bold text-walnut">{c.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="shrink-0 px-5 py-3.5 bg-white border-b border-earth/8">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  {discountUnlocked ? (
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                  ) : freeShipping ? (
                    <Check className="h-3.5 w-3.5 text-sage" />
                  ) : (
                    <Truck className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                  <span className="text-xs font-semibold text-walnut">
                    {progressText}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              {/* Glow bar */}
              <div className="h-2 bg-earth/10 rounded-full overflow-hidden relative">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${
                    discountUnlocked 
                      ? "from-sage to-emerald-500" 
                      : "from-terracotta via-amber-400 to-yellow-400"
                  } relative`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  {/* Shimmer on bar */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
                  />
                </motion.div>
              </div>
            </div>

            {/* ── Items List ── */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
              <AnimatePresence initial={false}>
                {items.map((item, index) => (
                  <motion.div
                    key={`${item.product.id}-${item.variant.id}`}
                    layout
                    initial={{ opacity: 0, x: 30, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                    className="bg-white rounded-2xl border border-earth/8 shadow-sm overflow-hidden group"
                  >
                    {/* Top accent bar */}
                    <div className="h-0.5 w-full bg-gradient-to-r from-terracotta/40 via-amber-300/40 to-transparent" />

                    <div className="flex gap-3 p-3.5">
                      {/* Thumbnail */}
                      <div className="h-[72px] w-[72px] rounded-2xl bg-gradient-to-br from-cream to-amber-50 flex items-center justify-center shrink-0 border border-earth/10 overflow-hidden shadow-sm">
                        {item.product.images?.[0] ? (
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            width={72}
                            height={72}
                            unoptimized={item.product.images[0].startsWith("/uploads/")}
                            className="w-full h-full object-cover"
                            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
                        ) : (
                          <span className="text-3xl">{CATEGORY_EMOJI[item.product.category] ?? "🥜"}</span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-extrabold text-walnut leading-tight line-clamp-2 group-hover:text-terracotta transition-colors">
                              {item.product.name}
                            </p>
                            {/* Pill tags */}
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="inline-flex items-center text-[10px] font-bold text-walnut/60 bg-muted/70 rounded-full px-2 py-0.5">
                                {item.variant.weight}{item.variant.weightUnit}
                              </span>
                              {item.variant.grade && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-terracotta bg-terracotta/10 rounded-full px-2 py-0.5">
                                  <Star className="h-2.5 w-2.5" /> {item.variant.grade}
                                </span>
                              )}
                              {item.product.origin && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-earth bg-amber-50 border border-earth/12 rounded-full px-1.5 py-0.5">
                                  <MapPin className="h-2 w-2" /> {item.product.origin}
                                </span>
                              )}
                            </div>
                            {item.subscriptionInterval === "monthly" && (
                              <div className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/40 rounded-full px-2 py-0.5 mt-1.5 select-none w-fit">
                                🔄 Subscribed (Monthly - 10% Off)
                              </div>
                            )}
                          </div>

                          {/* Remove */}
                          <button
                            onClick={() => removeItem(item.product.id, item.variant.id, item.subscriptionInterval)}
                            className="h-6 w-6 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-red-500 hover:bg-red-50 transition-all shrink-0 mt-0.5"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Qty + Price row */}
                        <div className="flex items-center justify-between mt-2.5">
                          {/* Stepper */}
                          <div className="flex items-center gap-0 bg-muted/60 rounded-xl p-0.5 border border-earth/8">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity - 1, item.subscriptionInterval)}
                              className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut active:scale-90"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <motion.span
                              key={item.quantity}
                              initial={{ scale: 1.3, color: "#c2410c" }}
                              animate={{ scale: 1, color: "#451a03" }}
                              className="w-8 text-center text-sm font-black"
                            >
                              {item.quantity}
                            </motion.span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.variant.id, item.quantity + 1, item.subscriptionInterval)}
                              className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-walnut active:scale-90"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <motion.p
                              key={(item.subscriptionInterval ? Math.round(item.variant.price * 0.9) : item.variant.price) * item.quantity}
                              initial={{ scale: 1.12 }}
                              animate={{ scale: 1 }}
                              className="text-sm font-black text-walnut"
                            >
                              ₹{((item.subscriptionInterval ? Math.round(item.variant.price * 0.9) : item.variant.price) * item.quantity).toLocaleString()}
                            </motion.p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              ₹{(item.subscriptionInterval ? Math.round(item.variant.price * 0.9) : item.variant.price).toLocaleString()} each
                              {item.subscriptionInterval && <span className="text-muted-foreground line-through ml-1">₹{item.variant.price}</span>}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Continue shopping link */}
              <Link
                href="/shop"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 py-3 text-xs font-bold text-terracotta hover:text-terracotta/80 transition-colors"
              >
                <Sparkles className="h-3 w-3" />
                Continue Shopping
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {/* ── Footer ── */}
            <div className="shrink-0 bg-white border-t border-earth/8 px-5 pt-4 pb-5 space-y-3.5">
              {/* Coupon */}
              <AnimatePresence mode="wait">
                {appliedCoupon ? (
                  <motion.div
                    key="applied"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-50 to-sage/8 rounded-2xl border border-sage/25"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-xl bg-sage/15 flex items-center justify-center">
                        <Sparkles className="h-3.5 w-3.5 text-sage" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-sage">{appliedCoupon.code} Applied! 🎉</p>
                        <p className="text-[10px] text-muted-foreground">{appliedCoupon.label}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setAppliedCoupon(null)}
                      className="h-7 w-7 flex items-center justify-center rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ) : couponInput ? (
                  <motion.div key="input" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input
                          value={couponCode}
                          onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                          onKeyDown={e => e.key === "Enter" && applyCoupon()}
                          placeholder="Enter code (FIRST10…)"
                          className="h-10 text-xs uppercase tracking-wider border-earth/20 focus:border-terracotta pl-9 rounded-xl"
                          autoFocus
                        />
                      </div>
                      <Button
                        size="sm"
                        onClick={applyCoupon}
                        className="h-10 bg-terracotta hover:bg-terracotta/90 px-4 text-xs font-black rounded-xl shadow-sm shrink-0"
                      >
                        Apply
                      </Button>
                      <button
                        onClick={() => { setCouponInput(false); setCouponError(""); setCouponCode(""); }}
                        className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-muted text-muted-foreground transition-colors shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <AnimatePresence>
                      {couponError && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="text-[11px] text-red-500 px-1"
                        >
                          {couponError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <motion.button
                    key="btn"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={() => setCouponInput(true)}
                    className="flex items-center gap-2.5 text-xs font-bold text-terracotta hover:text-terracotta/80 transition-colors w-full py-2.5 px-3.5 rounded-2xl border border-dashed border-terracotta/30 hover:border-terracotta/55 hover:bg-terracotta/4"
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="h-5 w-5 rounded-lg bg-terracotta/10 flex items-center justify-center">
                      <Tag className="h-3 w-3 text-terracotta" />
                    </div>
                    Have a coupon code?
                    <span className="ml-auto text-[9px] text-muted-foreground font-normal">FIRST10 · SAVE50</span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Price breakdown */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal <span className="text-[11px]">({totalItems} item{totalItems !== 1 ? "s" : ""})</span></span>
                  <span className="font-bold text-walnut">₹{subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex justify-between font-semibold text-sage"
                  >
                    <span className="flex items-center gap-1"><Tag className="h-3 w-3" /> {appliedCoupon?.code}</span>
                    <span>−₹{discount.toLocaleString()}</span>
                  </motion.div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1.5"><Truck className="h-3 w-3" /> Shipping</span>
                  <span className={`font-bold ${shipping === 0 ? "text-sage" : "text-walnut"}`}>
                    {shipping === 0
                      ? <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> Free</span>
                      : `₹${shipping}`}
                  </span>
                </div>
              </div>

              {/* Total box */}
              <div className="rounded-2xl bg-gradient-to-br from-walnut/5 via-cream/40 to-amber-50/60 border border-walnut/8 px-4 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-walnut/60 uppercase tracking-widest">Total</p>
                  <p className="text-[10px] text-muted-foreground">Incl. all taxes</p>
                </div>
                <div className="text-right">
                  <motion.p
                    key={total}
                    initial={{ scale: 1.18, color: "#c2410c" }}
                    animate={{ scale: 1, color: "#451a03" }}
                    transition={{ duration: 0.28, type: "spring" }}
                    className="text-2xl font-black"
                  >
                    ₹{total.toLocaleString()}
                  </motion.p>
                  {discount > 0 && (
                    <p className="text-[10px] font-bold text-sage flex items-center gap-0.5 justify-end">
                      <Sparkles className="h-2.5 w-2.5" /> Saving ₹{discount.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Checkout CTA */}
              <Link href="/checkout" onClick={() => setIsOpen(false)}>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="relative overflow-hidden rounded-2xl">
                  {/* Gradient BG */}
                  <div className="absolute inset-0 bg-gradient-to-r from-terracotta via-[#c25a30] to-[#a84420]" />
                  {/* Shimmer */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                    animate={{ x: ["-120%", "220%"] }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: "linear" }}
                  />
                  <div className="relative flex items-center justify-between px-5 h-14">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-white/80" />
                      <span className="text-sm font-black text-white">Checkout Now</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-white">₹{total.toLocaleString()}</span>
                      <div className="h-7 w-7 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                        <ArrowRight className="h-3.5 w-3.5 text-white" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>

              {/* Security note */}
              <p className="text-center text-[10px] text-muted-foreground flex items-center justify-center gap-1.5">
                <Shield className="h-3 w-3" /> 256-bit SSL Encrypted · Powered by Razorpay
              </p>

              {/* Trust pills */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { icon: Shield,  label: "Secure Pay",    bg: "bg-emerald-50",  color: "text-emerald-600" },
                  { icon: Truck,   label: "Fast Ship",     bg: "bg-blue-50",     color: "text-blue-600" },
                  { icon: Gift,    label: "Gift Wrap",     bg: "bg-amber-50",    color: "text-amber-600" },
                  { icon: Package, label: "Easy Returns",  bg: "bg-purple-50",   color: "text-purple-600" },
                ].map(({ icon: Icon, label, bg, color }) => (
                  <motion.div
                    key={label}
                    whileHover={{ scale: 1.06, y: -1 }}
                    transition={{ type: "spring", stiffness: 350 }}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-2xl ${bg} border border-earth/8`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${color}`} />
                    <span className="text-[8px] font-bold text-walnut/70 text-center leading-tight">{label}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
