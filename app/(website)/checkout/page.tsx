"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/store";
import type { CartItem } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { useRazorpay } from "@/lib/use-razorpay";
import {
  Truck, CreditCard, MapPin, Check, ChevronRight, Shield,
  Tag, Gift, Package, Phone, Mail, User, Home, Building2,
  Smartphone, Banknote, Lock, ArrowLeft, Sparkles, Clock,
  CheckCircle2, X, Info, Edit2, Loader2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = "shipping" | "payment" | "review" | "success";
type PaymentMethod = "card" | "upi" | "netbanking";

interface ShippingForm {
  firstName: string; lastName: string; email: string; phone: string;
  address: string; landmark: string; city: string; state: string; pincode: string;
  saveAddress: boolean;
}

interface PaymentForm {
  method: PaymentMethod;
  cardNumber: string; cardName: string; expiry: string; cvv: string;
  upiId: string;
}

const VALID_COUPONS: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  FIRST10:  { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50:   { type: "flat",    value: 50, label: "₹50 flat discount" },
  HEALTH20: { type: "percent", value: 20, label: "20% off health packs" },
};

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh",
];

const CATEGORY_EMOJI: Record<string, string> = {
  nuts: "🥜", "dried-fruits": "🍇", seeds: "🌱",
  mixes: "🥗", "nut-butters": "🫙", "gift-boxes": "🎁",
};

const STEPS: { id: Step; label: string; icon: typeof MapPin }[] = [
  { id: "shipping", label: "Shipping",  icon: MapPin      },
  { id: "payment",  label: "Payment",   icon: CreditCard  },
  { id: "review",   label: "Review",    icon: CheckCircle2 },
];

// ─── Shipping Step ────────────────────────────────────────────────────────────

function ShippingStep({ form, setForm, errors, onNext, states }: {
  form: ShippingForm;
  setForm: (f: ShippingForm) => void;
  errors: Partial<ShippingForm>;
  onNext: () => void;
  states: string[];
}) {
  const f = (field: keyof ShippingForm, value: string | boolean) =>
    setForm({ ...form, [field]: value });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-earth/8 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
            <MapPin className="h-4 w-4 text-terracotta" />
          </div>
          <div>
            <h2 className="text-base font-bold text-walnut">Shipping Address</h2>
            <p className="text-xs text-muted-foreground">Where should we deliver your order?</p>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name" icon={User} error={errors.firstName as string}>
              <Input value={form.firstName} onChange={e => f("firstName", e.target.value)}
                placeholder="Rahul" className={inputCls(errors.firstName as string)} />
            </Field>
            <Field label="Last Name" error={errors.lastName as string}>
              <Input value={form.lastName} onChange={e => f("lastName", e.target.value)}
                placeholder="Sharma" className={inputCls(errors.lastName as string)} />
            </Field>
          </div>
          {/* Contact */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email" icon={Mail} error={errors.email as string}>
              <Input type="email" value={form.email} onChange={e => f("email", e.target.value)}
                placeholder="rahul@email.com" className={inputCls(errors.email as string)} />
            </Field>
            <Field label="Phone" icon={Phone} error={errors.phone as string}>
              <Input value={form.phone} onChange={e => f("phone", e.target.value)}
                placeholder="+91 98765 43210" className={inputCls(errors.phone as string)} />
            </Field>
          </div>
          {/* Address */}
          <Field label="Street Address" icon={Home} error={errors.address as string}>
            <Input value={form.address} onChange={e => f("address", e.target.value)}
              placeholder="House no., Street, Area" className={inputCls(errors.address as string)} />
          </Field>
          <Field label="Landmark (optional)">
            <Input value={form.landmark} onChange={e => f("landmark", e.target.value)}
              placeholder="Near metro station, mall, etc." className="h-9 text-sm border-earth/20 focus:border-terracotta" />
          </Field>
          {/* City / State / PIN */}
          <div className="grid grid-cols-3 gap-3">
            <Field label="City" error={errors.city as string}>
              <Input value={form.city} onChange={e => f("city", e.target.value)}
                placeholder="Mumbai" className={inputCls(errors.city as string)} />
            </Field>
            <Field label="State" error={errors.state as string}>
              <select value={form.state} onChange={e => f("state", e.target.value)}
                className={`w-full h-9 rounded-lg border text-sm px-3 bg-white focus:outline-none focus:ring-1 focus:ring-terracotta ${errors.state ? "border-red-400" : "border-earth/20 focus:border-terracotta"}`}>
                <option value="">Select</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="PIN Code" error={errors.pincode as string}>
              <Input value={form.pincode} onChange={e => f("pincode", e.target.value.replace(/\D/g,"").slice(0,6))}
                placeholder="400001" className={inputCls(errors.pincode as string)} />
            </Field>
          </div>
          {/* Save address */}
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <div onClick={() => f("saveAddress", !form.saveAddress)}
              className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors ${form.saveAddress ? "bg-terracotta border-terracotta" : "border-earth/30 group-hover:border-terracotta/50"}`}>
              {form.saveAddress && <Check className="h-2.5 w-2.5 text-white" />}
            </div>
            <span className="text-sm text-muted-foreground">Save this address for future orders</span>
          </label>
        </div>
      </div>

      {/* Delivery estimate */}
      <div className="bg-sage/8 border border-sage/20 rounded-xl px-4 py-3 flex items-center gap-3">
        <Clock className="h-4 w-4 text-sage flex-shrink-0" />
        <div>
          <p className="text-sm font-medium text-walnut">Estimated Delivery: 3–5 business days</p>
          <p className="text-xs text-muted-foreground">Express delivery (1–2 days) available at checkout</p>
        </div>
      </div>

      <Button onClick={onNext}
        className="w-full bg-terracotta hover:bg-terracotta/90 h-12 text-base font-semibold rounded-xl gap-2 shadow-md hover:shadow-lg transition-all">
        Continue to Payment <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

// ─── Payment Step ─────────────────────────────────────────────────────────────

const PAYMENT_METHODS = [
  { id: "upi",        label: "UPI",                 sub: "GPay, PhonePe, Paytm, BHIM", icon: Smartphone },
  { id: "card",       label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay",    icon: CreditCard },
  { id: "netbanking", label: "Net Banking",        sub: "All major Indian banks",      icon: Building2  },
] as const;

function PaymentStep({ form, setForm, errors, onNext, onBack, formatCard, formatExpiry, total }: {
  form: PaymentForm; setForm: (f: PaymentForm) => void;
  errors: Partial<PaymentForm>; onNext: () => void; onBack: () => void;
  formatCard: (v: string) => string; formatExpiry: (v: string) => string;
  total: number;
}) {
  const f = (field: keyof PaymentForm, value: string) => setForm({ ...form, [field]: value });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-earth/8 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
            <CreditCard className="h-4 w-4 text-terracotta" />
          </div>
          <div>
            <h2 className="text-base font-bold text-walnut">Payment Method</h2>
            <p className="text-xs text-muted-foreground">All transactions are 256-bit SSL encrypted</p>
          </div>
          <div className="ml-auto flex items-center gap-1 text-xs text-sage">
            <Lock className="h-3 w-3" /> Secure
          </div>
        </div>
        <div className="p-5 space-y-4">
          {/* Method selector */}
          <div className="grid grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map(m => (
              <button key={m.id} onClick={() => setForm({ ...form, method: m.id as PaymentMethod })}
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                  form.method === m.id
                    ? "border-terracotta bg-terracotta/5 shadow-sm"
                    : "border-earth/15 hover:border-earth/30 bg-white"
                }`}>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${form.method === m.id ? "bg-terracotta/15" : "bg-muted"}`}>
                  <m.icon className={`h-4 w-4 ${form.method === m.id ? "text-terracotta" : "text-muted-foreground"}`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold leading-none ${form.method === m.id ? "text-walnut" : "text-walnut/80"}`}>{m.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{m.sub}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Card fields */}
          {form.method === "card" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 pt-1">
              <Field label="Card Number" icon={CreditCard} error={errors.cardNumber as string}>
                <Input value={form.cardNumber}
                  onChange={e => f("cardNumber", formatCard(e.target.value))}
                  placeholder="1234 5678 9012 3456" maxLength={19}
                  className={inputCls(errors.cardNumber as string)} />
              </Field>
              <Field label="Name on Card" icon={User} error={errors.cardName as string}>
                <Input value={form.cardName} onChange={e => f("cardName", e.target.value)}
                  placeholder="RAHUL SHARMA" className={inputCls(errors.cardName as string)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Expiry Date" error={errors.expiry as string}>
                  <Input value={form.expiry}
                    onChange={e => f("expiry", formatExpiry(e.target.value))}
                    placeholder="MM/YY" maxLength={5}
                    className={inputCls(errors.expiry as string)} />
                </Field>
                <Field label="CVV" error={errors.cvv as string}>
                  <Input value={form.cvv} onChange={e => f("cvv", e.target.value.replace(/\D/g,"").slice(0,4))}
                    placeholder="•••" type="password" maxLength={4}
                    className={inputCls(errors.cvv as string)} />
                </Field>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                <Shield className="h-3.5 w-3.5 text-sage flex-shrink-0" />
                Your card details are encrypted and never stored on our servers.
              </div>
            </motion.div>
          )}

          {/* UPI field */}
          {form.method === "upi" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 pt-1">
              <Field label="UPI ID" icon={Smartphone} error={errors.upiId as string}>
                <Input value={form.upiId} onChange={e => f("upiId", e.target.value)}
                  placeholder="yourname@upi" className={inputCls(errors.upiId as string)} />
              </Field>
              <div className="flex flex-wrap gap-2">
                {["@okaxis","@ybl","@paytm","@oksbi"].map(suffix => (
                  <button key={suffix} onClick={() => {
                    const base = form.upiId.split("@")[0] || "yourname";
                    f("upiId", base + suffix);
                  }} className="text-xs px-2.5 py-1 rounded-lg bg-muted hover:bg-terracotta/10 hover:text-terracotta transition-colors border border-earth/15">
                    {suffix}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* (Cash on Delivery removed) */}

          {/* Net banking info */}
          {form.method === "netbanking" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 flex items-start gap-2.5">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">You'll be redirected to your bank's secure portal to complete the payment after placing the order.</p>
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="flex-1 h-12 rounded-xl border-earth/20 gap-2 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button onClick={onNext}
          className="flex-[2] bg-terracotta hover:bg-terracotta/90 h-12 text-base font-semibold rounded-xl gap-2 shadow-md hover:shadow-lg transition-all">
          Review Order <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─── Field Helper ──────────────────────────────────────────────────────────────

function Field({ label, icon: Icon, error, children }: {
  label: string;
  icon?: React.ElementType;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-walnut/70 flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </label>
      {children}
      {error && <p className="text-[10px] text-red-500">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return `h-9 text-sm border-earth/20 focus:border-terracotta ${error ? "border-red-400 bg-red-50/30" : ""}`;
}

// ─── Review Step ───────────────────────────────────────────────────────────────

function ReviewStep({ shipping, payment, onBack, onPlace, total, onEditShipping, onEditPayment, isProcessing, paymentError }: {
  shipping: ShippingForm;
  payment: PaymentForm;
  onBack: () => void;
  onPlace: () => void;
  total: number;
  onEditShipping: () => void;
  onEditPayment: () => void;
  isProcessing: boolean;
  paymentError: string;
}) {
  const methodLabel: Record<string, string> = {
    upi: "UPI",
    card: "Credit / Debit Card",
    netbanking: "Net Banking",
  };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-earth/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
              <MapPin className="h-4 w-4 text-terracotta" />
            </div>
            <h2 className="text-base font-bold text-walnut">Shipping Address</h2>
          </div>
          <button onClick={onEditShipping} className="text-xs text-terracotta hover:underline flex items-center gap-1">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        <div className="p-5 text-sm text-walnut/80 space-y-0.5">
          <p className="font-semibold text-walnut">{shipping.firstName} {shipping.lastName}</p>
          <p>{shipping.address}{shipping.landmark ? `, ${shipping.landmark}` : ""}</p>
          <p>{shipping.city}, {shipping.state} – {shipping.pincode}</p>
          <p className="text-muted-foreground">{shipping.phone} · {shipping.email}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-earth/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-terracotta" />
            </div>
            <h2 className="text-base font-bold text-walnut">Payment Method</h2>
          </div>
          <button onClick={onEditPayment} className="text-xs text-terracotta hover:underline flex items-center gap-1">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        <div className="p-5 text-sm text-walnut/80">
          <p className="font-semibold text-walnut">{methodLabel[payment.method]}</p>
          {payment.method === "card" && payment.cardNumber && (
            <p className="text-muted-foreground">•••• •••• •••• {payment.cardNumber.replace(/\s/g,"").slice(-4)}</p>
          )}
          {payment.method === "upi" && payment.upiId && (
            <p className="text-muted-foreground">{payment.upiId}</p>
          )}
        </div>
      </div>

      <div className="bg-sage/8 border border-sage/20 rounded-xl px-4 py-3 flex items-start gap-3">
        <Shield className="h-4 w-4 text-sage flex-shrink-0 mt-0.5" />
        <p className="text-xs text-walnut/70">
          By placing your order you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1 h-12 rounded-xl border-earth/20 gap-2 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button onClick={onPlace} disabled={isProcessing}
          className="flex-[2] bg-terracotta hover:bg-terracotta/90 h-12 text-base font-semibold rounded-xl gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-70">
          {isProcessing ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
          ) : (
            <>Pay ₹{total.toLocaleString()} <Sparkles className="h-4 w-4" /></>
          )}
        </Button>
      </div>
      {paymentError && (
        <motion.div
          initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
        >
          <X className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{paymentError}</p>
        </motion.div>
      )}
    </div>
  );
}

// ─── Order Sidebar ─────────────────────────────────────────────────────────────

function OrderSidebar({
  items, subtotal, shippingFee, giftFee, discount, total,
  totalItems, savings, appliedCoupon,
  couponCode, setCouponCode, couponInput, setCouponInput,
  couponError, setCouponError, applyCoupon, removeAppliedCoupon,
  giftWrap, setGiftWrap, giftMessage, setGiftMessage,
}: {
  items: CartItem[];
  subtotal: number; shippingFee: number; giftFee: number;
  discount: number; total: number; totalItems: number; savings: number;
  appliedCoupon: { code: string; label: string } | null;
  couponCode: string; setCouponCode: (v: string) => void;
  couponInput: boolean; setCouponInput: (v: boolean) => void;
  couponError: string; setCouponError: (v: string) => void;
  applyCoupon: () => void; removeAppliedCoupon: () => void;
  giftWrap: boolean; setGiftWrap: (v: boolean) => void;
  giftMessage: string; setGiftMessage: (v: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayedItems = isExpanded ? items : items.slice(0, 3);
  const hasMoreItems = items.length > 3;

  return (
    <motion.div 
      className="bg-white rounded-2xl border border-earth/10 shadow-lg overflow-hidden sticky top-20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* Header with gradient accent */}
      <div className="relative px-5 py-4 border-b border-earth/8 bg-gradient-to-r from-white to-cream/30">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-terracotta to-gold" />
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-walnut flex items-center gap-2">
            <motion.div 
              className="h-9 w-9 rounded-xl bg-terracotta/10 flex items-center justify-center"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Package className="h-4 w-4 text-terracotta" />
            </motion.div>
            Order Summary
          </h2>
          <Badge className="bg-terracotta/10 text-terracotta border-0 text-xs px-2.5 py-1">
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Badge>
        </div>
      </div>

      {/* Items with animations */}
      <div className="divide-y divide-earth/8 max-h-72 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {displayedItems.map((item, index) => (
            <motion.div 
              key={`${item.product.id}-${item.variant.weight}`} 
              className="flex gap-3 px-5 py-3 hover:bg-cream/30 transition-colors cursor-pointer group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={{ x: 4 }}
            >
              <motion.div 
                className="h-12 w-12 rounded-xl bg-gradient-to-br from-cream to-muted flex items-center justify-center text-xl flex-shrink-0 border border-earth/10 shadow-sm"
                whileHover={{ scale: 1.1, rotate: -5 }}
              >
                {CATEGORY_EMOJI[item.product.category] ?? "🥜"}
              </motion.div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-walnut line-clamp-1 group-hover:text-terracotta transition-colors">
                  {item.product.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.variant.weight}{item.variant.weightUnit} × {item.quantity}
                </p>
                {item.product.origin && (
                  <p className="text-[10px] text-earth mt-0.5">📍 {item.product.origin}</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-walnut">₹{(item.variant.price * item.quantity).toLocaleString()}</p>
                {item.quantity > 1 && (
                  <p className="text-[10px] text-muted-foreground">₹{item.variant.price} each</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Show more/less toggle */}
        {hasMoreItems && (
          <motion.button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full py-2 text-xs font-medium text-terracotta hover:text-terracotta/80 flex items-center justify-center gap-1 bg-cream/50"
            whileHover={{ backgroundColor: "rgba(180, 83, 9, 0.05)" }}
            whileTap={{ scale: 0.98 }}
          >
            {isExpanded ? (
              <>Show less <ChevronRight className="h-3 w-3 rotate-90" /></>
            ) : (
              <>Show {items.length - 3} more items <ChevronRight className="h-3 w-3 -rotate-90" /></>
            )}
          </motion.button>
        )}
      </div>

      <div className="px-5 py-4 space-y-3 border-t border-earth/8 bg-gradient-to-b from-white to-cream/20">
        {/* Enhanced Coupon Section */}
        <AnimatePresence mode="wait">
          {!appliedCoupon ? (
            <motion.div
              key="coupon-input"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              {!couponInput ? (
                <motion.button 
                  onClick={() => setCouponInput(true)}
                  className="flex items-center gap-2 text-sm text-terracotta hover:text-terracotta/80 font-medium w-full py-2 rounded-lg hover:bg-terracotta/5 transition-colors"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                  >
                    <Tag className="h-3.5 w-3.5" />
                  </motion.div>
                  Have a coupon code?
                  <span className="text-xs text-muted-foreground ml-auto">Try FIRST10, SAVE50</span>
                </motion.button>
              ) : (
                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={couponCode} 
                        onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                        placeholder="Enter code (e.g. FIRST10)" 
                        className="h-10 text-sm border-earth/20 uppercase pl-9"
                        onKeyDown={e => e.key === "Enter" && applyCoupon()}
                      />
                    </div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button size="sm" onClick={applyCoupon} className="bg-terracotta hover:bg-terracotta/90 h-10 px-4 text-xs font-semibold">
                        Apply
                      </Button>
                    </motion.div>
                    <motion.button 
                      onClick={() => { setCouponInput(false); setCouponError(""); setCouponCode(""); }}
                      className="h-10 w-10 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground"
                      whileHover={{ rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="h-4 w-4" />
                    </motion.button>
                  </div>
                  <AnimatePresence>
                    {couponError && (
                      <motion.p 
                        className="text-[11px] text-red-500 flex items-center gap-1"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <Info className="h-3 w-3" /> {couponError}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              className="flex items-center justify-between bg-gradient-to-r from-sage/10 to-sage/5 border border-sage/30 rounded-xl px-4 py-3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-4 w-4 text-sage" />
                </motion.div>
                <div>
                  <p className="text-xs font-bold text-sage">{appliedCoupon.code} Applied!</p>
                  <p className="text-[10px] text-muted-foreground">{appliedCoupon.label}</p>
                </div>
              </div>
              <motion.button 
                onClick={removeAppliedCoupon} 
                className="text-muted-foreground hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="h-4 w-4" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Gift wrap with animation */}
        <motion.div 
          className={`rounded-xl border transition-all duration-300 ${giftWrap ? 'border-terracotta/30 bg-terracotta/5' : 'border-earth/10 bg-white'}`}
          whileHover={{ borderColor: "rgba(180, 83, 9, 0.3)" }}
        >
          <div 
            className="flex items-center justify-between gap-3 p-3 cursor-pointer"
            onClick={() => setGiftWrap(!giftWrap)}
          >
            <div className="flex items-center gap-3">
              <motion.div 
                className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${giftWrap ? 'bg-terracotta' : 'bg-terracotta/10'}`}
                animate={giftWrap ? { rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5 }}
              >
                <Gift className={`h-4 w-4 ${giftWrap ? 'text-white' : 'text-terracotta'}`} />
              </motion.div>
              <div>
                <p className="text-sm font-semibold text-walnut flex items-center gap-1.5">
                  Add Gift Wrap
                  {giftWrap && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-xs text-sage">✓ Added</motion.span>}
                </p>
                <p className="text-[11px] text-muted-foreground">Premium packaging + personalized message</p>
              </div>
            </div>
            <p className="text-sm font-bold text-terracotta">₹29</p>
          </div>
          
          <AnimatePresence>
            {giftWrap && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="px-3 pb-3"
              >
                <textarea
                  value={giftMessage} 
                  onChange={e => setGiftMessage(e.target.value)}
                  placeholder="Add a heartfelt message for your loved one... 💝"
                  className="w-full text-sm border border-earth/20 rounded-lg px-3 py-2.5 resize-none h-20 focus:outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/10 transition-all"
                  maxLength={150}
                />
                <p className="text-[10px] text-muted-foreground mt-1 text-right">{giftMessage.length}/150</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <Separator className="bg-earth/10" />

        {/* Animated Price breakdown */}
        <div className="space-y-2 text-sm">
          <motion.div 
            className="flex justify-between text-muted-foreground"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span>Subtotal ({totalItems} items)</span>
            <span className="font-medium text-walnut">₹{subtotal.toLocaleString()}</span>
          </motion.div>
          
          <motion.div 
            className="flex justify-between"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <span className="text-muted-foreground">Shipping</span>
            <span className={shippingFee === 0 ? "text-sage font-semibold flex items-center gap-1" : "font-medium text-walnut"}>
              {shippingFee === 0 ? (
                <>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, delay: 0.3 }}
                  >
                    🎉
                  </motion.span>
                  Free
                </>
              ) : `₹${shippingFee}`}
            </span>
          </motion.div>
          
          {giftFee > 0 && (
            <motion.div 
              className="flex justify-between text-muted-foreground"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <span>Gift wrap</span>
              <span className="font-medium text-walnut">₹{giftFee}</span>
            </motion.div>
          )}
          
          {discount > 0 && (
            <motion.div 
              className="flex justify-between text-sage font-semibold bg-sage/10 rounded-lg px-2 py-1 -mx-2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span className="flex items-center gap-1">
                <Tag className="h-3 w-3" /> Coupon ({appliedCoupon?.code})
              </span>
              <span>-₹{discount}</span>
            </motion.div>
          )}
        </div>

        <Separator className="bg-earth/10" />

        {/* Total with emphasis */}
        <motion.div 
          className="flex justify-between items-end py-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div>
            <span className="text-sm font-semibold text-walnut">Total Amount</span>
            <p className="text-[10px] text-muted-foreground">Inclusive of all taxes</p>
          </div>
          <div className="text-right">
            <motion.span 
              className="text-2xl font-bold text-walnut"
              key={total}
              initial={{ scale: 1.2, color: "#c2410c" }}
              animate={{ scale: 1, color: "#451a03" }}
              transition={{ duration: 0.3 }}
            >
              ₹{total.toLocaleString()}
            </motion.span>
          </div>
        </motion.div>

        {/* Savings celebration */}
        <AnimatePresence>
          {savings > 0 && (
            <motion.div 
              className="bg-gradient-to-r from-sage/20 via-sage/10 to-sage/20 border border-sage/30 rounded-xl px-4 py-3 text-center relative overflow-hidden"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              />
              <p className="text-xs font-bold text-sage relative z-10 flex items-center justify-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                You&apos;re saving ₹{savings} on this order!
                <Sparkles className="h-3.5 w-3.5" />
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Trust badges */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          {[
            { icon: Shield, label: "SSL Secure", color: "text-emerald-600" },
            { icon: Truck, label: "Fast Delivery", color: "text-blue-600" },
            { icon: CheckCircle2, label: "FSSAI Certified", color: "text-amber-600" },
          ].map(({ icon: Icon, label, color }, i) => (
            <motion.div 
              key={label} 
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ y: -2, scale: 1.02 }}
            >
              <Icon className={`h-4 w-4 ${color}`} />
              <span className="text-[10px] font-medium text-muted-foreground text-center leading-tight">{label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Success Screen ────────────────────────────────────────────────────────────

function SuccessScreen({ orderNumber, total, items }: {
  orderNumber: string;
  total: number;
  items: CartItem[];
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="h-24 w-24 rounded-full bg-sage/15 border-4 border-sage/30 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 className="h-12 w-12 text-sage" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h1 className="text-2xl font-black text-walnut mb-2">Order Placed! 🎉</h1>
          <p className="text-muted-foreground mb-1">Thank you for your order.</p>
          <p className="text-sm font-semibold text-walnut mb-6">Order #{orderNumber}</p>

          <div className="bg-white rounded-2xl border border-earth/10 shadow-sm p-5 text-left mb-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-walnut border-b border-earth/8 pb-3">
              <Package className="h-4 w-4 text-terracotta" />
              {items.length} item{items.length !== 1 ? "s" : ""} · ₹{total.toLocaleString()}
            </div>
            {items.slice(0, 3).map((item) => (
              <div key={item.product.id} className="flex items-center gap-3">
                <span className="text-lg">{CATEGORY_EMOJI[item.product.category] ?? "🥜"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-walnut line-clamp-1">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">{item.variant.weight}g × {item.quantity}</p>
                </div>
                <p className="text-sm font-bold text-walnut">₹{(item.variant.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
            {items.length > 3 && (
              <p className="text-xs text-muted-foreground text-center">+{items.length - 3} more items</p>
            )}
          </div>

          <div className="bg-terracotta/5 border border-terracotta/15 rounded-xl px-4 py-3 text-sm text-walnut/70 mb-6 flex items-center gap-2">
            <Truck className="h-4 w-4 text-terracotta flex-shrink-0" />
            Estimated delivery in <strong className="text-walnut ml-1">3–5 business days</strong>
          </div>

          <div className="flex gap-3">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full h-11 rounded-xl border-earth/20">
                Back to Home
              </Button>
            </Link>
            <Link href="/shop" className="flex-1">
              <Button className="w-full bg-terracotta hover:bg-terracotta/90 h-11 rounded-xl gap-2">
                Shop More <ArrowLeft className="h-4 w-4 rotate-180" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

function CheckoutPage() {
  const { user, loading, openAuth } = useAuth();
  const { items, getTotalPrice, clearCart } = useCart();
  const { pay } = useRazorpay();

  const [step, setStep]           = useState<Step>("shipping");
  const [couponCode, setCouponCode] = useState("");
  const [couponInput, setCouponInput] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<null | {
    code: string; type: "percent" | "flat"; value: number; label: string;
  }>(null);
  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap]     = useState(false);
  const [orderNumber]               = useState(() => `DF${Date.now().toString().slice(-8)}`);
  const [paymentError, setPaymentError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [shipping, setShippingForm] = useState<ShippingForm>({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", landmark: "", city: "", state: "", pincode: "",
    saveAddress: false,
  });

  const [payment, setPayment] = useState<PaymentForm>({
    method: "upi",
    cardNumber: "", cardName: "", expiry: "", cvv: "", upiId: "",
  });

  const [shippingErrors, setShippingErrors] = useState<Partial<ShippingForm>>({});
  const [paymentErrors, setPaymentErrors]   = useState<Partial<PaymentForm>>({});

  const subtotal    = getTotalPrice();
  const shippingFee = subtotal >= 499 ? 0 : 49;
  const giftFee     = giftWrap ? 29 : 0;
  const discount    = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;
  const total      = subtotal + shippingFee + giftFee - discount;
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const savings    = (subtotal >= 499 ? 49 : 0) + discount;
  const stepIndex  = STEPS.findIndex(s => s.id === step);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const found = VALID_COUPONS[code];
    if (found) {
      setAppliedCoupon({ code, ...found });
      setCouponError(""); setCouponCode(""); setCouponInput(false);
    } else {
      setCouponError("Invalid coupon code. Try FIRST10, SAVE50 or HEALTH20");
    }
  };

  const validateShipping = () => {
    const e: Partial<ShippingForm> = {};
    if (!shipping.firstName.trim()) e.firstName = "Required";
    if (!shipping.lastName.trim())  e.lastName  = "Required";
    if (!shipping.email.trim() || !/\S+@\S+\.\S+/.test(shipping.email)) e.email = "Valid email required";
    if (!shipping.phone.trim() || shipping.phone.replace(/\D/g,"").length < 10) e.phone = "Valid 10-digit number required";
    if (!shipping.address.trim()) e.address = "Required";
    if (!shipping.city.trim())    e.city    = "Required";
    if (!shipping.state)          e.state   = "Required";
    if (!shipping.pincode.trim() || !/^\d{6}$/.test(shipping.pincode)) e.pincode = "Valid 6-digit PIN required";
    setShippingErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    const e: Partial<PaymentForm> = {};
    if (payment.method === "card") {
      if (!payment.cardNumber.replace(/\s/g,"") || payment.cardNumber.replace(/\s/g,"").length < 16) e.cardNumber = "Valid 16-digit number required";
      if (!payment.cardName.trim()) e.cardName = "Required";
      if (!payment.expiry || !/^\d{2}\/\d{2}$/.test(payment.expiry)) e.expiry = "MM/YY format required";
      if (!payment.cvv || payment.cvv.length < 3) e.cvv = "3-4 digits required";
    }
    if (payment.method === "upi") {
      if (!payment.upiId.trim() || !payment.upiId.includes("@")) e.upiId = "Valid UPI ID required (e.g. name@upi)";
    }
    setPaymentErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleShippingNext = () => { if (validateShipping()) setStep("payment"); };
  const handlePaymentNext  = () => { if (validatePayment())  setStep("review");  };

  // ── Real Razorpay payment ─────────────────────────────────────────────────
  const handlePlaceOrder = async () => {
    setPaymentError("");
    setIsProcessing(true);

    // 1) Create internal order record (amounts in paise)
    try {
      const itemsPayload = items.map((it) => ({
        productName: it.product.name,
        productSlug: it.product.slug,
        quantity: it.quantity,
        price: Math.round(it.variant.price * 100),
        total: Math.round(it.variant.price * 100) * it.quantity,
        variantDetails: { weight: it.variant.weight, weightUnit: it.variant.weightUnit },
      }));

      const createRes = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: `${shipping.firstName} ${shipping.lastName}`.trim(),
          guestEmail: shipping.email,
          guestPhone: `+91${shipping.phone.replace(/\D/g, "").slice(-10)}`,
          shippingAddress: {
            line1: shipping.address,
            line2: shipping.landmark || undefined,
            city: shipping.city,
            state: shipping.state,
            pincode: shipping.pincode,
            country: 'India',
          },
          subtotal: Math.round(subtotal * 100),
          shippingCost: Math.round(shippingFee * 100),
          total: Math.round(total * 100),
          paymentMethod: payment.method,
          items: itemsPayload,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.success) {
        setIsProcessing(false);
        setPaymentError(createData.error || 'Failed to create order');
        return;
      }

      const internalOrderId = createData.orderId;
      const receipt = createData.orderNumber || orderNumber;

      // 2) Open Razorpay for the created internal order (amount already in paise)
      const result = await pay({
        amount:        createData.total, // already in paise
        receipt:       receipt,
        internalOrderId: internalOrderId,
        customerName:  `${shipping.firstName} ${shipping.lastName}`.trim(),
        customerEmail: shipping.email,
        customerPhone: `+91${shipping.phone.replace(/\D/g, "").slice(-10)}`,
        description:   `ValleyNuts order — ${totalItems} item${totalItems !== 1 ? "s" : ""}`,
      });

      setIsProcessing(false);

      if (result.success) {
        clearCart();
        setStep("success");
      } else {
        setPaymentError(result.error || "Payment failed. Please try again.");
      }
      return;
    } catch (err) {
      console.error('Place order error:', err);
      setIsProcessing(false);
      setPaymentError('Network error while creating order.');
      return;
    }
  };

  const formatCard = (v: string) =>
    v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g,"").slice(0,4);
    return d.length >= 3 ? `${d.slice(0,2)}/${d.slice(2)}` : d;
  };

  // ── Auth gate ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
        <div className="h-20 w-20 rounded-2xl bg-terracotta/10 flex items-center justify-center mb-5">
          <Lock className="h-10 w-10 text-terracotta/60" />
        </div>
        <h1 className="text-2xl font-bold text-walnut mb-2">Sign in to checkout</h1>
        <p className="text-muted-foreground mb-7 max-w-xs">
          Create a free account or sign in to place your order securely.
        </p>
        <Button
          onClick={openAuth}
          className="bg-terracotta hover:bg-terracotta/90 gap-2 rounded-xl h-11 px-8 text-base font-semibold"
        >
          <User className="h-4 w-4" /> Sign In to Continue
        </Button>
        <Link href="/shop" className="mt-4 text-sm text-muted-foreground hover:text-terracotta transition-colors">
          ← Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0 && step !== "success") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
        <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mb-5">
          <Package className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <h1 className="text-2xl font-bold text-walnut mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-7 max-w-xs">Add some products before heading to checkout.</p>
        <Link href="/shop">
          <Button className="bg-terracotta hover:bg-terracotta/90 gap-2 rounded-xl h-11 px-6">
            Browse Products <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  if (step === "success") return <SuccessScreen orderNumber={orderNumber} total={total} items={items} />;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="bg-white border-b border-earth/10 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-terracotta to-earth flex items-center justify-center">
              <span className="text-sm">🥜</span>
            </div>
            <span className="font-bold text-walnut">ValleyNuts<span className="text-terracotta">.</span></span>
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-sage" />
            <span>Secure Checkout</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-10">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
          <Link href="/" className="hover:text-walnut transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="hover:text-walnut transition-colors">Shop</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-walnut font-medium">Checkout</span>
        </div>

        <div className="flex items-center gap-0 mb-8 max-w-sm">
          {STEPS.map((s, i) => {
            const done    = i < stepIndex;
            const current = i === stepIndex;
            return (
              <div key={s.id} className="flex items-center flex-1 last:flex-none">
                <button
                  onClick={() => done ? setStep(s.id) : undefined}
                  className={`flex items-center gap-2 ${done ? "cursor-pointer" : "cursor-default"}`}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done    ? "bg-sage text-white" :
                    current ? "bg-terracotta text-white shadow-md shadow-terracotta/30" :
                              "bg-muted text-muted-foreground"
                  }`}>
                    {done ? <Check className="h-4 w-4" /> : <s.icon className="h-3.5 w-3.5" />}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${current ? "text-walnut" : done ? "text-sage" : "text-muted-foreground"}`}>
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mx-2 transition-colors ${i < stepIndex ? "bg-sage" : "bg-earth/15"}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-3 space-y-4">
            <AnimatePresence mode="wait">
              {step === "shipping" && (
                <motion.div key="shipping" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.2 }}>
                  <ShippingStep form={shipping} setForm={setShippingForm} errors={shippingErrors} onNext={handleShippingNext} states={INDIAN_STATES} />
                </motion.div>
              )}
              {step === "payment" && (
                <motion.div key="payment" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.2 }}>
                  <PaymentStep form={payment} setForm={setPayment} errors={paymentErrors} onNext={handlePaymentNext} onBack={() => setStep("shipping")} formatCard={formatCard} formatExpiry={formatExpiry} total={total} />
                </motion.div>
              )}
              {step === "review" && (
                <motion.div key="review" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.2 }}>
                  <ReviewStep shipping={shipping} payment={payment} onBack={() => setStep("payment")} onPlace={handlePlaceOrder} total={total} onEditShipping={() => setStep("shipping")} onEditPayment={() => setStep("payment")} isProcessing={isProcessing} paymentError={paymentError} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="lg:col-span-2">
            <OrderSidebar
              items={items} subtotal={subtotal} shippingFee={shippingFee}
              giftFee={giftFee} discount={discount} total={total}
              totalItems={totalItems} savings={savings}
              appliedCoupon={appliedCoupon}
              couponCode={couponCode} setCouponCode={setCouponCode}
              couponInput={couponInput} setCouponInput={setCouponInput}
              couponError={couponError} setCouponError={setCouponError}
              applyCoupon={applyCoupon}
              removeAppliedCoupon={() => setAppliedCoupon(null)}
              giftWrap={giftWrap} setGiftWrap={setGiftWrap}
              giftMessage={giftMessage} setGiftMessage={setGiftMessage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
