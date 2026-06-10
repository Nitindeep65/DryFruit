"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/store";
import type { CartItem } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { useRazorpay } from "@/lib/use-razorpay";
import {
  Truck, CreditCard, MapPin, Check, ChevronRight, Shield,
  Tag, Gift, Package, Phone, Mail, User, Home,
  Lock, ArrowLeft, Sparkles, Clock,
  CheckCircle2, X, Info, Edit2, Loader2, ShoppingBag,
  Star, Zap, ArrowRight, Printer,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Step = "shipping" | "payment" | "review" | "success";
type PaymentMethod = "razorpay" | "cod";

interface ShippingForm {
  firstName: string; lastName: string; email: string; phone: string;
  address: string; landmark: string; city: string; state: string; pincode: string;
  saveAddress: boolean;
}
interface PaymentForm { method: PaymentMethod; }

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

const STEPS: { id: Step; label: string; sub: string; icon: typeof MapPin }[] = [
  { id: "shipping", label: "Shipping",  sub: "Address",       icon: MapPin },
  { id: "payment",  label: "Payment",   sub: "Method",        icon: CreditCard },
  { id: "review",   label: "Review",    sub: "& Place Order", icon: CheckCircle2 },
];

const VALID_COUPONS: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  VALLEY10: { type: "percent", value: 10, label: "10% off on ₹999+" },
  FIRST10:  { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50:   { type: "flat",    value: 50, label: "₹50 flat discount" },
  HEALTH20: { type: "percent", value: 20, label: "20% off health packs" },
};

// ─── Field Helper ───────────────────────────────────────────────────────────────
function Field({ label, icon: Icon, error, required, children }: {
  label: string; icon?: React.ElementType; error?: string;
  required?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-walnut/60 uppercase tracking-wide flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}{required && <span className="text-terracotta">*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="text-[11px] text-red-500 flex items-center gap-1"
          >
            <Info className="h-3 w-3 shrink-0" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function inputCls(error?: string) {
  return `h-10 text-sm rounded-xl border-earth/20 focus:border-terracotta bg-white/80 transition-colors ${
    error ? "border-red-400 bg-red-50/30 focus:border-red-400" : "focus:ring-1 focus:ring-terracotta/20"
  }`;
}

// ─── Step Header Card ───────────────────────────────────────────────────────────
function StepCard({ icon: Icon, title, sub, children }: {
  icon: React.ElementType; title: string; sub: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-3xl border border-earth/10 shadow-sm overflow-hidden">
      {/* Top accent */}
      <div className="h-0.5 bg-gradient-to-r from-terracotta via-amber-400 to-transparent" />
      <div className="px-6 py-4 border-b border-earth/8 flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-terracotta/15 to-amber-100/40 border border-terracotta/15 flex items-center justify-center">
          <Icon className="h-5 w-5 text-terracotta" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-walnut leading-none">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── Shipping Step ──────────────────────────────────────────────────────────────
function ShippingStep({ form, setForm, errors, onNext, states }: {
  form: ShippingForm; setForm: (f: ShippingForm) => void;
  errors: Partial<ShippingForm>; onNext: () => void; states: string[];
}) {
  const f = (field: keyof ShippingForm, value: string | boolean) =>
    setForm({ ...form, [field]: value });

  return (
    <div className="space-y-4">
      <StepCard icon={MapPin} title="Shipping Address" sub="Where should we deliver your order?">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name" icon={User} error={errors.firstName as string} required>
              <Input value={form.firstName} onChange={e => f("firstName", e.target.value)}
                placeholder="Rahul" className={inputCls(errors.firstName as string)} />
            </Field>
            <Field label="Last Name" error={errors.lastName as string} required>
              <Input value={form.lastName} onChange={e => f("lastName", e.target.value)}
                placeholder="Sharma" className={inputCls(errors.lastName as string)} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Email" icon={Mail} error={errors.email as string} required>
              <Input type="email" value={form.email} onChange={e => f("email", e.target.value)}
                placeholder="rahul@email.com" className={inputCls(errors.email as string)} />
            </Field>
            <Field label="Phone" icon={Phone} error={errors.phone as string} required>
              <Input value={form.phone} onChange={e => f("phone", e.target.value)}
                placeholder="+91 98765 43210" className={inputCls(errors.phone as string)} />
            </Field>
          </div>

          <Field label="Street Address" icon={Home} error={errors.address as string} required>
            <Input value={form.address} onChange={e => f("address", e.target.value)}
              placeholder="House no., Street, Area" className={inputCls(errors.address as string)} />
          </Field>

          <Field label="Landmark (optional)">
            <Input value={form.landmark} onChange={e => f("landmark", e.target.value)}
              placeholder="Near metro station, mall, etc."
              className="h-10 text-sm rounded-xl border-earth/20 focus:border-terracotta bg-white/80" />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="City" error={errors.city as string} required>
              <Input value={form.city} onChange={e => f("city", e.target.value)}
                placeholder="Mumbai" className={inputCls(errors.city as string)} />
            </Field>
            <Field label="State" error={errors.state as string} required>
              <select
                value={form.state} onChange={e => f("state", e.target.value)}
                className={`w-full h-10 rounded-xl border text-sm px-3 bg-white/80 focus:outline-none focus:ring-1 focus:ring-terracotta/20 transition-colors ${
                  errors.state ? "border-red-400 bg-red-50/30" : "border-earth/20 focus:border-terracotta"
                }`}
              >
                <option value="">Select</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="PIN Code" error={errors.pincode as string} required>
              <Input value={form.pincode}
                onChange={e => f("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="400001" className={inputCls(errors.pincode as string)} />
            </Field>
          </div>

          {/* Save address toggle */}
          <label className="flex items-center gap-3 cursor-pointer group p-3 rounded-2xl hover:bg-cream/40 transition-colors">
            <div
              onClick={() => f("saveAddress", !form.saveAddress)}
              className={`h-5 w-5 rounded-lg border-2 flex items-center justify-center transition-all ${
                form.saveAddress
                  ? "bg-terracotta border-terracotta shadow-md shadow-terracotta/25"
                  : "border-earth/30 group-hover:border-terracotta/50"
              }`}
            >
              {form.saveAddress && <Check className="h-3 w-3 text-white" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-walnut">Save this address</p>
              <p className="text-[11px] text-muted-foreground">For faster checkout next time</p>
            </div>
          </label>
        </div>
      </StepCard>

      {/* Delivery estimate banner */}
      <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-cream/60 border border-amber-200/60">
        <div className="h-9 w-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
          <Clock className="h-4 w-4 text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-walnut">Estimated Delivery: 3–5 business days</p>
          <p className="text-xs text-muted-foreground">Express (1–2 day) delivery available at next step</p>
        </div>
        <div className="ml-auto">
          <span className="text-[10px] font-black text-amber-600 bg-amber-100 border border-amber-200 rounded-full px-2.5 py-1 uppercase tracking-wide">Standard</span>
        </div>
      </div>

      {/* CTA */}
      <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
        <Button onClick={onNext}
          className="w-full h-14 text-base font-black rounded-2xl gap-2.5 shadow-lg shadow-terracotta/25 relative overflow-hidden group"
          style={{ background: "linear-gradient(135deg, #c2410c 0%, #a83d12 50%, #92370f 100%)" }}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-12"
            animate={{ x: ["-120%", "220%"] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: "linear" }}
          />
          <span className="relative flex items-center gap-2.5">
            Continue to Payment <ChevronRight className="h-5 w-5" />
          </span>
        </Button>
      </motion.div>
    </div>
  );
}

// ─── Payment Step ───────────────────────────────────────────────────────────────
function PaymentStep({ onNext, onBack, total, selectedMethod, setSelectedMethod }: {
  onNext: () => void; onBack: () => void; total: number;
  selectedMethod: PaymentMethod; setSelectedMethod: (m: PaymentMethod) => void;
}) {
  return (
    <div className="space-y-4">
      <StepCard icon={CreditCard} title="Payment Method" sub="All transactions are 256-bit SSL encrypted">
        <div className="space-y-4">
          {/* Razorpay card */}
          <div
            onClick={() => setSelectedMethod("razorpay")}
            className={`relative overflow-hidden rounded-2xl border-2 p-4 cursor-pointer transition-all ${
              selectedMethod === "razorpay"
                ? "border-terracotta/40 bg-gradient-to-br from-terracotta/4 to-amber-50/60"
                : "border-earth/10 hover:border-earth/25 bg-white"
            }`}
          >
            {selectedMethod === "razorpay" && (
              <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-terracotta flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                selectedMethod === "razorpay" ? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-blue-500/25" : "bg-muted text-muted-foreground"
              }`}>
                <CreditCard className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-extrabold text-walnut">Pay Online via Razorpay</p>
                <p className="text-xs text-muted-foreground mt-0.5">No card details stored on our end</p>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {["UPI", "Cards", "Net Banking", "Wallets"].map(m => (
                    <span key={m} className="text-[9px] font-bold text-walnut/60 bg-muted/80 border border-earth/12 rounded-full px-2 py-0.5">{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* COD option */}
          <div
            onClick={() => setSelectedMethod("cod")}
            className={`relative overflow-hidden rounded-2xl border-2 p-4 cursor-pointer transition-all ${
              selectedMethod === "cod"
                ? "border-terracotta/40 bg-gradient-to-br from-terracotta/4 to-amber-50/60"
                : "border-earth/10 hover:border-earth/25 bg-white"
            }`}
          >
            {selectedMethod === "cod" && (
              <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-terracotta flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                selectedMethod === "cod" ? "bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-amber-500/25" : "bg-muted text-muted-foreground"
              }`}>
                <Truck className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-extrabold text-walnut">Cash on Delivery (COD)</p>
                <p className="text-xs text-muted-foreground mt-0.5">Pay in cash upon delivery. Includes ₹49 handling fee.</p>
              </div>
            </div>
          </div>

          {/* Security assurance */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: Shield, label: "256-bit SSL", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
              { icon: Lock, label: "PCI Compliant", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
              { icon: Zap, label: "Instant Confirm", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
            ].map(({ icon: Icon, label, color, bg, border }) => (
              <div key={label} className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl ${bg} border ${border}`}>
                <Icon className={`h-4 w-4 ${color}`} />
                <span className="text-[9px] font-extrabold text-walnut/70 text-center">{label}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
            Secured transactions · Your info is safe.
          </p>
        </div>
      </StepCard>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="h-12 px-6 rounded-2xl border-earth/20 gap-2 text-sm font-semibold hover:bg-muted/40">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
          <Button onClick={onNext}
            className="w-full h-12 text-sm font-black rounded-2xl gap-2 shadow-lg shadow-terracotta/20 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #c2410c 0%, #a83d12 100%)" }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-12"
              animate={{ x: ["-120%", "220%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: "linear" }}
            />
            <span className="relative flex items-center gap-2">Review Order <ChevronRight className="h-4 w-4" /></span>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Review Step ────────────────────────────────────────────────────────────────
function ReviewStep({ shipping, payment, onBack, onPlace, total, onEditShipping, onEditPayment, isProcessing, paymentError }: {
  shipping: ShippingForm; payment: PaymentForm;
  onBack: () => void; onPlace: () => void; total: number;
  onEditShipping: () => void; onEditPayment: () => void;
  isProcessing: boolean; paymentError: string;
}) {
  return (
    <div className="space-y-3.5">
      {/* Shipping summary */}
      <div className="bg-white rounded-3xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="h-0.5 bg-gradient-to-r from-terracotta via-amber-400 to-transparent" />
        <div className="px-5 py-4 border-b border-earth/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-terracotta/10 flex items-center justify-center">
              <MapPin className="h-4 w-4 text-terracotta" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-walnut">Shipping Address</h2>
              <p className="text-[10px] text-muted-foreground">Delivering to</p>
            </div>
          </div>
          <button onClick={onEditShipping}
            className="flex items-center gap-1.5 text-xs font-bold text-terracotta bg-terracotta/8 hover:bg-terracotta/15 px-3 py-1.5 rounded-xl transition-all">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        <div className="px-5 py-4">
          <p className="text-sm font-extrabold text-walnut">{shipping.firstName} {shipping.lastName}</p>
          <p className="text-sm text-walnut/65 mt-1 leading-relaxed">
            {shipping.address}{shipping.landmark ? `, ${shipping.landmark}` : ""}
          </p>
          <p className="text-sm text-walnut/65">{shipping.city}, {shipping.state} – {shipping.pincode}</p>
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-earth/8">
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Phone className="h-3 w-3" /> {shipping.phone}
            </span>
            <span className="h-3 w-px bg-earth/20" />
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground truncate">
              <Mail className="h-3 w-3 shrink-0" /> {shipping.email}
            </span>
          </div>
        </div>
      </div>

      {/* Payment summary */}
      <div className="bg-white rounded-3xl border border-earth/10 shadow-sm overflow-hidden">
        <div className="h-0.5 bg-gradient-to-r from-blue-500 via-indigo-400 to-transparent" />
        <div className="px-5 py-4 border-b border-earth/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-blue-50 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-walnut">Payment Method</h2>
              <p className="text-[10px] text-muted-foreground">How you&apos;ll pay</p>
            </div>
          </div>
          <button onClick={onEditPayment}
            className="flex items-center gap-1.5 text-xs font-bold text-terracotta bg-terracotta/8 hover:bg-terracotta/15 px-3 py-1.5 rounded-xl transition-all">
            <Edit2 className="h-3 w-3" /> Edit
          </button>
        </div>
        <div className="px-5 py-4 flex items-center gap-3">
          <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
            payment.method === "cod" ? "bg-gradient-to-br from-amber-600 to-orange-700 shadow-amber-500/25" : "bg-gradient-to-br from-blue-600 to-indigo-700 shadow-blue-500/25"
          }`}>
            {payment.method === "cod" ? <Truck className="h-4 w-4 text-white" /> : <Lock className="h-4 w-4 text-white" />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-extrabold text-walnut">
              {payment.method === "cod" ? "Cash on Delivery (COD)" : "Pay Online via Razorpay"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {payment.method === "cod" ? "Pay in cash upon delivery" : "UPI · Cards · Net Banking · Wallets"}
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
            <Shield className="h-2.5 w-2.5" /> Secure
          </div>
        </div>
      </div>

      {/* Delivery estimate banner on review step */}
      <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/40">
        <Clock className="h-4.5 w-4.5 text-amber-600 shrink-0" />
        <p className="text-xs text-muted-foreground">
          Estimated Delivery: <span className="font-bold text-walnut">3–5 business days</span>. {payment.method === "cod" ? "Pay ₹" + total.toLocaleString() + " in cash upon delivery." : "Online payment will be processed securely."}
        </p>
      </div>

      {/* Terms */}
      <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-muted/30 border border-earth/8">
        <Shield className="h-4 w-4 text-earth/40 shrink-0 mt-0.5" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          By placing your order you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 text-walnut/70 hover:text-terracotta transition-colors font-medium">Terms of Service</Link>
          {" "}and{" "}
          <span className="underline underline-offset-2 cursor-pointer text-walnut/70 hover:text-terracotta transition-colors font-medium">Privacy Policy</span>.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="h-14 px-6 rounded-2xl border-earth/20 gap-2 text-sm font-semibold hover:bg-muted/40">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <motion.div className="flex-[2]" whileHover={{ scale: !isProcessing ? 1.01 : 1 }} whileTap={{ scale: !isProcessing ? 0.98 : 1 }}>
          <Button
            onClick={onPlace}
            disabled={isProcessing}
            className="w-full h-14 text-base font-black rounded-2xl gap-2.5 shadow-xl shadow-terracotta/25 relative overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed"
            style={{ background: isProcessing ? undefined : "linear-gradient(135deg, #c2410c 0%, #a83d12 60%, #7c2d0e 100%)" }}
          >
            {!isProcessing && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                animate={{ x: ["-120%", "220%"] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: "linear" }}
              />
            )}
            <span className="relative flex items-center gap-2">
              {isProcessing ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Processing…</>
              ) : payment.method === "cod" ? (
                <><Check className="h-4 w-4" /> Place COD Order (₹{total.toLocaleString()})</>
              ) : (
                <><Lock className="h-4 w-4" /> Pay ₹{total.toLocaleString()} Securely</>
              )}
            </span>
          </Button>
        </motion.div>
      </div>

      <AnimatePresence>
        {paymentError && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
            className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            <div className="h-6 w-6 rounded-lg bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
              <X className="h-3.5 w-3.5" />
            </div>
            <p>{paymentError}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Order Sidebar ──────────────────────────────────────────────────────────────
function OrderSidebar({
  items, subtotal, shippingFee, giftFee, codFee, discount, total,
  totalItems, savings, appliedCoupon,
  couponCode, setCouponCode, couponInput, setCouponInput,
  couponError, setCouponError, applyCoupon, removeAppliedCoupon,
  giftWrap, setGiftWrap, giftMessage, setGiftMessage,
}: {
  items: CartItem[];
  subtotal: number; shippingFee: number; giftFee: number; codFee: number;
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
      className="sticky top-20 overflow-hidden rounded-3xl border border-earth/12 shadow-2xl shadow-walnut/8"
      style={{ background: "rgba(255,255,255,0.97)" }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* ── Premium Header ── */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-walnut via-walnut/95 to-[#2d1600]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(193,127,89,0.3)_0%,transparent_60%)]" />
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/8 to-transparent skew-x-12"
          animate={{ x: ["-120%", "220%"] }}
          transition={{ duration: 4, repeat: Infinity, repeatDelay: 5, ease: "linear" }}
        />
        <div className="relative px-5 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/12 border border-white/18 flex items-center justify-center backdrop-blur-sm">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight">Order Summary</h2>
              <p className="text-[11px] text-white/55 mt-0.5">Review before you pay</p>
            </div>
          </div>
          <motion.div
            className="flex items-center gap-1.5 bg-terracotta/80 border border-terracotta/60 rounded-full px-3 py-1.5"
            whileHover={{ scale: 1.05 }}
          >
            <ShoppingBag className="h-3 w-3 text-white" />
            <span className="text-[11px] font-extrabold text-white">{totalItems} item{totalItems !== 1 ? "s" : ""}</span>
          </motion.div>
        </div>
      </div>

      {/* ── Cart Items ── */}
      <div className="divide-y divide-earth/8 max-h-64 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {displayedItems.map((item, index) => {
            const itemPrice = item.subscriptionInterval === "monthly" ? Math.round(item.variant.price * 0.9) : item.variant.price;
            const lineTotal = itemPrice * item.quantity;
            return (
              <motion.div
                key={`${item.product.id}-${item.variant.weight}-${item.subscriptionInterval || "once"}`}
                className="flex gap-3 px-4 py-3.5 hover:bg-cream/40 transition-colors group"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.06, duration: 0.3 }}
                whileHover={{ x: 3 }}
              >
                <motion.div
                  className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cream to-amber-50 border border-earth/12 shadow-sm flex items-center justify-center text-xl shrink-0"
                  whileHover={{ scale: 1.1, rotate: -4 }}
                >
                  {CATEGORY_EMOJI[item.product.category] ?? "🥜"}
                </motion.div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-walnut line-clamp-1 group-hover:text-terracotta transition-colors leading-tight">
                    {item.product.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="inline-flex items-center text-[10px] font-semibold text-walnut/60 bg-muted/60 rounded-full px-2 py-0.5">
                      {item.variant.weight}{item.variant.weightUnit}
                    </span>
                    <span className="inline-flex items-center text-[10px] font-semibold text-terracotta/80 bg-terracotta/8 rounded-full px-2 py-0.5">
                      × {item.quantity}
                    </span>
                    {item.subscriptionInterval === "monthly" && (
                      <span className="inline-flex items-center text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/40 rounded-full px-1.5 py-0.5">
                        🔄 Monthly
                      </span>
                    )}
                    {item.product.origin && (
                      <span className="hidden sm:inline-flex items-center text-[9px] font-medium text-earth bg-amber-50 border border-earth/12 rounded-full px-2 py-0.5 gap-0.5">
                        <MapPin className="h-2.5 w-2.5" /> {item.product.origin}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-black text-walnut">₹{lineTotal.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    ₹{itemPrice.toLocaleString()} each
                    {item.subscriptionInterval === "monthly" && <span className="line-through ml-1 text-muted-foreground/70">₹{item.variant.price}</span>}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {hasMoreItems && (
          <motion.button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full py-2.5 text-xs font-semibold text-terracotta hover:text-terracotta/80 flex items-center justify-center gap-1.5 bg-gradient-to-r from-cream/40 via-white to-cream/40"
            whileTap={{ scale: 0.98 }}
          >
            {isExpanded ? (
              <><ChevronRight className="h-3.5 w-3.5 rotate-90" /> Show less</>
            ) : (
              <><ChevronRight className="h-3.5 w-3.5 -rotate-90" /> Show {items.length - 3} more items</>
            )}
          </motion.button>
        )}
      </div>

      {/* ── Bottom Panel ── */}
      <div className="px-5 py-4 space-y-3.5 bg-gradient-to-b from-white via-cream/10 to-cream/25 border-t border-earth/8">
        {/* Coupon */}
        <AnimatePresence mode="wait">
          {!appliedCoupon ? (
            <motion.div key="coupon-input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {!couponInput ? (
                <motion.button
                  onClick={() => setCouponInput(true)}
                  className="flex items-center gap-2.5 text-sm text-terracotta font-semibold w-full py-2.5 px-3.5 rounded-2xl border border-dashed border-terracotta/35 hover:border-terracotta/60 hover:bg-terracotta/5 transition-all"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="h-6 w-6 rounded-lg bg-terracotta/10 flex items-center justify-center shrink-0">
                    <Tag className="h-3 w-3 text-terracotta" />
                  </div>
                  Have a coupon code?
                  <span className="ml-auto text-[10px] text-muted-foreground font-normal tracking-wide">VALLEY10 · FIRST10</span>
                </motion.button>
              ) : (
                <motion.div className="space-y-2" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={couponCode}
                        onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                        placeholder="Enter coupon code"
                        className="h-10 text-sm border-earth/20 uppercase pl-9 rounded-xl focus:border-terracotta"
                        onKeyDown={e => e.key === "Enter" && applyCoupon()}
                        autoFocus
                      />
                    </div>
                    <Button size="sm" onClick={applyCoupon} className="bg-terracotta hover:bg-terracotta/90 h-10 px-4 text-xs font-bold rounded-xl shadow-sm">Apply</Button>
                    <button onClick={() => { setCouponInput(false); setCouponError(""); setCouponCode(""); }}
                      className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-muted text-muted-foreground transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <AnimatePresence>
                    {couponError && (
                      <motion.p className="text-[11px] text-red-500 flex items-center gap-1.5 px-1"
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <Info className="h-3 w-3 shrink-0" /> {couponError}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-sage/8 border border-sage/25 rounded-2xl px-4 py-3"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-xl bg-sage/15 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-sage" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-sage">{appliedCoupon.code} Applied!</p>
                  <p className="text-[10px] text-muted-foreground">{appliedCoupon.label}</p>
                </div>
              </div>
              <button onClick={removeAppliedCoupon} className="text-muted-foreground hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gift Wrap */}
        <div
          className={`rounded-2xl border cursor-pointer transition-all duration-300 ${
            giftWrap
              ? "border-terracotta/40 bg-gradient-to-r from-terracotta/6 to-amber-50/60 shadow-sm shadow-terracotta/10"
              : "border-earth/12 bg-white hover:border-earth/25 hover:shadow-sm"
          }`}
          onClick={() => setGiftWrap(!giftWrap)}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <motion.div
                className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-300 ${giftWrap ? "bg-terracotta shadow-md shadow-terracotta/25" : "bg-terracotta/10"}`}
                animate={{ rotate: giftWrap ? [0, -10, 10, 0] : 0 }}
                transition={{ duration: 0.4 }}
              >
                <Gift className={`h-4 w-4 transition-colors ${giftWrap ? "text-white" : "text-terracotta"}`} />
              </motion.div>
              <div>
                <p className="text-sm font-bold text-walnut flex items-center gap-2">
                  Add Gift Wrap
                  {giftWrap && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="text-[9px] font-extrabold text-white bg-sage rounded-full px-2 py-0.5 uppercase tracking-wide">
                      ✓ Added
                    </motion.span>
                  )}
                </p>
                <p className="text-[10px] text-muted-foreground">Premium box + personal message</p>
              </div>
            </div>
            <span className="text-sm font-extrabold text-terracotta shrink-0">+₹29</span>
          </div>
          <AnimatePresence>
            {giftWrap && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="px-4 pb-3.5">
                <textarea
                  value={giftMessage} onChange={e => setGiftMessage(e.target.value)}
                  onClick={e => e.stopPropagation()}
                  placeholder="Add a heartfelt message... 💝"
                  className="w-full text-sm border border-earth/20 rounded-xl px-3 py-2.5 resize-none h-16 focus:outline-none focus:border-terracotta transition-colors bg-white/80"
                  maxLength={150}
                />
                <p className="text-[10px] text-muted-foreground text-right mt-0.5">{giftMessage.length}/150</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-earth/20 to-transparent" />
          <span className="text-[10px] font-semibold text-earth/50 uppercase tracking-widest">Price Details</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-earth/20 to-transparent" />
        </div>

        {/* Price Breakdown */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center text-muted-foreground">
            <span>Subtotal <span className="text-[11px]">({totalItems} item{totalItems !== 1 ? "s" : ""})</span></span>
            <span className="font-bold text-walnut">₹{subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground flex items-center gap-1.5"><Truck className="h-3 w-3" /> Shipping</span>
            <span className={`font-bold ${shippingFee === 0 ? "text-sage" : "text-walnut"}`}>
              {shippingFee === 0 ? <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> Free</span> : `₹${shippingFee}`}
            </span>
          </div>
          {giftFee > 0 && (
            <div className="flex justify-between items-center text-muted-foreground">
              <span className="flex items-center gap-1.5"><Gift className="h-3 w-3" /> Gift wrap</span>
              <span className="font-bold text-walnut">₹{giftFee}</span>
            </div>
          )}
          {codFee > 0 && (
            <div className="flex justify-between items-center text-muted-foreground">
              <span className="flex items-center gap-1.5"><Truck className="h-3 w-3 text-terracotta" /> COD Handling Fee</span>
              <span className="font-bold text-walnut">₹{codFee}</span>
            </div>
          )}
          {discount > 0 && (
            <motion.div
              className="flex justify-between items-center bg-gradient-to-r from-sage/12 to-emerald-50 rounded-xl px-3 py-2 -mx-1"
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            >
              <span className="flex items-center gap-1.5 font-semibold text-sage"><Tag className="h-3 w-3" /> {appliedCoupon?.code}</span>
              <span className="font-extrabold text-sage">−₹{discount}</span>
            </motion.div>
          )}
        </div>

        {/* Total */}
        <div className="rounded-2xl bg-gradient-to-br from-walnut/4 via-transparent to-cream/60 border border-walnut/8 px-4 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-walnut/70 uppercase tracking-widest mb-0.5">Total Amount</p>
            <p className="text-[10px] text-muted-foreground">Inclusive of all taxes</p>
          </div>
          <motion.div key={total} initial={{ scale: 1.2, color: "#c2410c" }} animate={{ scale: 1, color: "#451a03" }}
            transition={{ duration: 0.3, type: "spring" }} className="text-3xl font-black">
            ₹{total.toLocaleString()}
          </motion.div>
        </div>

        {/* Savings Banner */}
        <AnimatePresence>
          {savings > 0 && (
            <motion.div
              className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sage/18 via-emerald-50/80 to-sage/18 border border-sage/25 px-4 py-2.5 text-center"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            >
              <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ["-100%", "200%"] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 4 }} />
              <p className="text-xs font-extrabold text-sage relative z-10 flex items-center justify-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                You&apos;re saving ₹{savings.toLocaleString()} on this order!
                <Sparkles className="h-3.5 w-3.5" />
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trust Badges */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { icon: Shield, label: "SSL Secured", sub: "256-bit", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
            { icon: Truck, label: "Fast Delivery", sub: "3–5 Days", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
            { icon: CheckCircle2, label: "FSSAI Cert.", sub: "Verified", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
          ].map(({ icon: Icon, label, sub, color, bg, border }) => (
            <motion.div key={label}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl ${bg} border ${border}`}
              whileHover={{ scale: 1.04, y: -1 }} transition={{ type: "spring", stiffness: 300 }}
            >
              <Icon className={`h-4 w-4 ${color}`} />
              <div className="text-center">
                <p className="text-[9px] font-extrabold text-walnut/80 leading-none">{label}</p>
                <p className="text-[8px] text-muted-foreground mt-0.5">{sub}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Success Screen ─────────────────────────────────────────────────────────────
function WashiTape() {
  return (
    <div 
      className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-9 bg-[#e0d6c8]/85 backdrop-blur-[1.5px] border border-[#d3c7b6]/30 flex items-center justify-around px-3 shadow-[0_2px_5px_rgba(0,0,0,0.05)] rotate-[-1.5deg] z-10 select-none pointer-events-none print:hidden"
      style={{
        clipPath: "polygon(0% 12%, 4% 0%, 96% 0%, 100% 12%, 97% 50%, 100% 88%, 96% 100%, 4% 100%, 0% 88%, 3% 50%)"
      }}
    >
      {[...Array(4)].map((_, i) => (
        <svg key={i} className="w-5 h-5 text-stone-700/35 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" strokeLinecap="round" />
          <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}

function Barcode({ value }: { value: string }) {
  const bars = [];
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }
  for (let i = 0; i < 46; i++) {
    const isGap = i % 2 === 1;
    const val = Math.abs((hash >> i) & 3) + 1; // 1, 2, 3
    const width = val === 4 ? 1 : val;
    bars.push({ isGap, width });
  }
  return (
    <div className="flex flex-col items-center gap-1.5 my-5 select-none">
      <div className="flex items-stretch h-11 bg-transparent opacity-85">
        {bars.map((bar, idx) => (
          <div
            key={idx}
            className={bar.isGap ? "bg-transparent" : "bg-stone-800"}
            style={{ width: `${bar.width * 1.5}px` }}
          />
        ))}
      </div>
      <span className="text-[10px] font-mono tracking-[0.25em] text-stone-600 uppercase mt-0.5">
        {value}
      </span>
    </div>
  );
}

function SuccessScreen({
  orderNumber,
  total,
  items = [],
  shipping,
  payment,
  subtotal,
  shippingFee,
  giftFee,
  codFee,
  discount,
  savings,
  appliedCoupon,
}: {
  orderNumber: string;
  total: number;
  items?: CartItem[];
  shipping?: ShippingForm;
  payment?: PaymentForm;
  subtotal?: number;
  shippingFee?: number;
  giftFee?: number;
  codFee?: number;
  discount?: number;
  savings?: number;
  appliedCoupon?: null | { code: string; label: string };
}) {
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const teethCount = 38;
  const generateJaggedClipPath = () => {
    const points = [];
    for (let i = 0; i <= teethCount; i++) {
      const x = (i / teethCount) * 100;
      const y = i % 2 === 0 ? "0px" : "10px";
      points.push(`${x.toFixed(2)}% ${y}`);
    }
    for (let i = teethCount; i >= 0; i--) {
      const x = (i / teethCount) * 100;
      const y = i % 2 === 0 ? "100%" : "calc(100% - 10px)";
      points.push(`${x.toFixed(2)}% ${y}`);
    }
    return `polygon(${points.join(", ")})`;
  };

  const clipPathString = generateJaggedClipPath();

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).toUpperCase();

  const formatPrice = (val: number = 0) => {
    return `₹${val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Safe checks for fallback values
  const displaySubtotal = subtotal !== undefined ? subtotal : total;
  const displayItems = items || [];
  const displayShipping = shipping || {
    firstName: "Customer",
    lastName: "",
    phone: "",
    email: "",
    address: "Online Order",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
  };
  const displayPayment = payment || { method: "razorpay" };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF8F5] to-cream/60 flex flex-col items-center justify-center px-4 py-12 md:py-20 print:bg-white print:min-h-0 print:py-0">
      
      {/* Visual background wrapper / Cardboard background */}
      <div className="relative w-full max-w-md bg-gradient-to-br from-[#c6af9b] via-[#bda183] to-[#a08569] p-6 md:p-10 rounded-[2.5rem] border border-stone-700/10 shadow-2xl overflow-hidden print-cardboard-container print:bg-white print:p-0 print:shadow-none print:border-none print:my-0 print:max-w-full">
        {/* Cardboard grain overlay */}
        <div className="absolute inset-0 bg-stone-900/5 mix-blend-overlay pointer-events-none rounded-[2.5rem] print:hidden" />
        
        {/* Washi Tape */}
        <WashiTape />
        
        {/* The Paper Receipt */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: -0.8 }}
          transition={{ type: "spring", duration: 1.2, bounce: 0.15 }}
          className="relative bg-[#FAF7F2] text-[#332211] pt-12 pb-10 px-6 md:px-8 shadow-[0_15px_35px_rgba(0,0,0,0.18),0_5px_15px_rgba(0,0,0,0.08)] print-receipt-paper print:rotate-0 print:shadow-none print:border-none print:p-0 print:bg-white print:[clip-path:none]"
          style={{ clipPath: clipPathString }}
        >
          {/* Subtle vertical crease and folds shadow */}
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.45)_0%,rgba(0,0,0,0.02)_28%,rgba(255,255,255,0.6)_50%,rgba(0,0,0,0.05)_75%,rgba(255,255,255,0.25)_100%)] opacity-35 mix-blend-overlay pointer-events-none print:hidden" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-red-400/8 pointer-events-none print:hidden" />
          
          {/* Header */}
          <div className="text-center mb-6">
            <h2 className="font-serif text-xs tracking-[0.3em] font-medium text-stone-500 uppercase">Valley Nuts</h2>
            <h1 className="font-serif text-xl tracking-[0.1em] font-black text-stone-800 uppercase mt-1">Order Receipt</h1>
          </div>

          <div className="border-t border-dashed border-stone-300 my-4" />

          {/* Metadata */}
          <div className="font-mono text-[11px] leading-relaxed text-stone-600 space-y-1">
            <div className="flex justify-between">
              <span>RECEIPT REF:</span>
              <span className="font-bold text-stone-800">#{orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>DATE/TIME:</span>
              <span>{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span>PAYMENT METHOD:</span>
              <span className="uppercase">{displayPayment.method === "cod" ? "Cash on Delivery" : "Online via Razorpay"}</span>
            </div>
            <div className="flex justify-between">
              <span>CUSTOMER:</span>
              <span className="uppercase">{displayShipping.firstName} {displayShipping.lastName}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-stone-300 my-4" />

          {/* Items Header */}
          <div className="font-mono text-xs text-stone-500 flex justify-between mb-2 uppercase tracking-wider">
            <span>Description</span>
            <span>Amount</span>
          </div>

          {/* Items list */}
          <div className="space-y-3">
            {displayItems.map((item, idx) => {
              const itemPrice = item.subscriptionInterval === "monthly" ? Math.round(item.variant.price * 0.9) : item.variant.price;
              return (
                <div key={idx} className="flex justify-between items-baseline gap-4 font-mono text-xs tracking-tight text-stone-700 leading-normal">
                  <span className="uppercase text-left flex-1">
                    {item.product.name} ({item.variant.weight}{item.variant.weightUnit})
                    {item.subscriptionInterval === "monthly" && " (MONTHLY SUBSCRIPTION)"}
                    <span className="text-[10px] text-stone-500 ml-1">×{item.quantity}</span>
                  </span>
                  <span className="shrink-0 font-semibold">{formatPrice(itemPrice * item.quantity)}</span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-dashed border-stone-300 my-4" />

          {/* Price Breakdown */}
          <div className="font-mono text-[11px] leading-relaxed text-stone-600 space-y-1">
            <div className="flex justify-between">
              <span>SUBTOTAL:</span>
              <span>{formatPrice(displaySubtotal)}</span>
            </div>
            
            {shippingFee !== undefined && shippingFee > 0 && (
              <div className="flex justify-between">
                <span>SHIPPING CHARGES:</span>
                <span>{formatPrice(shippingFee)}</span>
              </div>
            )}
            {shippingFee === 0 && (
              <div className="flex justify-between text-green-700 font-semibold">
                <span>SHIPPING:</span>
                <span>FREE</span>
              </div>
            )}

            {giftFee !== undefined && giftFee > 0 && (
              <div className="flex justify-between">
                <span>GIFT WRAP FEE:</span>
                <span>{formatPrice(giftFee)}</span>
              </div>
            )}

            {codFee !== undefined && codFee > 0 && (
              <div className="flex justify-between">
                <span>COD HANDLING FEE:</span>
                <span>{formatPrice(codFee)}</span>
              </div>
            )}

            {discount !== undefined && discount > 0 && (
              <div className="flex justify-between text-green-700 font-bold">
                <span>DISCOUNT ({appliedCoupon?.code || "COUPON"}):</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
          </div>

          <div className="border-t border-stone-400 my-3" />

          {/* TOTAL */}
          <div className="flex justify-between items-baseline font-serif font-black text-stone-900 text-lg uppercase tracking-wide py-1">
            <span>Total:</span>
            <span>{formatPrice(total)}</span>
          </div>

          <div className="border-t border-dashed border-stone-400 my-3" />

          {/* Shipping Address */}
          <div className="font-mono text-[10px] text-stone-600 leading-normal space-y-1 py-1">
            <div className="font-bold text-stone-500 tracking-wider uppercase mb-1">Delivery Address:</div>
            <div className="uppercase font-bold text-stone-800">{displayShipping.firstName} {displayShipping.lastName}</div>
            <div className="uppercase">{displayShipping.address}</div>
            {displayShipping.landmark && <div className="uppercase">Landmark: {displayShipping.landmark}</div>}
            <div className="uppercase">{displayShipping.city}, {displayShipping.state} - {displayShipping.pincode}</div>
            {displayShipping.phone && <div>TEL: +91 {displayShipping.phone}</div>}
          </div>

          <div className="border-t border-dashed border-stone-300 my-4" />

          {/* Footer Text */}
          <div className="text-center font-serif text-[10px] italic tracking-wider text-stone-600 uppercase mb-4">
            100% Farm Fresh & Premium Quality
          </div>

          {/* Dynamic Barcode */}
          <Barcode value={orderNumber} />

          <div className="text-center font-serif text-[10px] tracking-[0.2em] font-extrabold text-stone-700 uppercase mt-4 select-none">
            Valid Forever
          </div>
        </motion.div>
      </div>

      {/* Action Buttons (print/my orders/etc) */}
      <div className="w-full max-w-md mt-8 space-y-3.5 print:hidden">
        {/* Status card */}
        <div className="flex items-center gap-3 px-5 py-4 bg-emerald-50 border border-emerald-200/50 rounded-2xl shadow-sm">
          <div className="h-9 w-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-black text-walnut">Order Confirmed! 🎉</p>
            <p className="text-xs text-muted-foreground">Receipt saved. Thank you for shopping with us!</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handlePrint}
            variant="outline"
            className="w-full h-12 rounded-2xl border-earth/25 gap-2 font-semibold text-sm hover:bg-muted/30 hover:border-earth/40 transition-colors shadow-sm"
          >
            <Printer className="h-4 w-4" /> Print Receipt
          </Button>
          <Link href={`/track?order=${orderNumber}`}>
            <Button
              className="w-full h-12 rounded-2xl gap-2 font-bold text-sm shadow-md shadow-sage/15 hover:shadow-lg transition-all"
              style={{ background: "linear-gradient(135deg, #5a7d5a 0%, #4a6b4a 100%)" }}
            >
              <Truck className="h-4 w-4" /> Track Order
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/account?tab=orders&from=checkout">
            <Button variant="ghost" className="w-full h-12 rounded-2xl border border-earth/10 gap-2 font-semibold text-sm text-stone-600 hover:text-stone-800 hover:bg-muted/20">
              <User className="h-4 w-4" /> My Orders
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="ghost" className="w-full h-12 rounded-2xl gap-2 text-muted-foreground hover:text-walnut font-semibold">
              Shop More <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────────
function CheckoutPage() {
  const { user, loading, openAuth } = useAuth();
  const { items, getTotalPrice, clearCart } = useCart();
  const { pay } = useRazorpay();

  const [step, setStep]               = useState<Step>("shipping");
  const [couponCode, setCouponCode]   = useState("");
  const [couponInput, setCouponInput] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<null | {
    code: string; type: "percent" | "flat"; value: number; label: string;
  }>(null);
  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap]       = useState(false);
  const [orderNumber]                 = useState(() => `DF${Date.now().toString().slice(-8)}`);
  const [actualOrderNumber, setActualOrderNumber] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<null | {
    orderNumber: string;
    total: number;
    items: CartItem[];
    shipping: ShippingForm;
    payment: PaymentForm;
    subtotal: number;
    shippingFee: number;
    giftFee: number;
    codFee: number;
    discount: number;
    savings: number;
    appliedCoupon: null | { code: string; label: string };
  }>(null);

  const [shipping, setShippingForm] = useState<ShippingForm>({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", landmark: "", city: "", state: "", pincode: "",
    saveAddress: false,
  });
  const [payment, setPayment] = useState<PaymentForm>({ method: "razorpay" });
  const [shippingErrors, setShippingErrors] = useState<Partial<ShippingForm>>({});

  const subtotal    = getTotalPrice();
  const shippingFee = subtotal >= 499 ? 0 : 49;
  const giftFee     = giftWrap ? 29 : 0;
  const codFee      = payment.method === "cod" ? 49 : 0;
  const discount    = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round(subtotal * appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;
  const total      = subtotal + shippingFee + giftFee + codFee - discount;
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const savings    = (subtotal >= 499 ? 49 : 0) + discount;
  const stepIndex  = STEPS.findIndex(s => s.id === step);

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
      setCouponError("Invalid coupon code. Try VALLEY10, FIRST10, SAVE50 or HEALTH20");
    }
  };

  const validateShipping = () => {
    const e: Partial<ShippingForm> = {};
    if (!shipping.firstName.trim()) e.firstName = "Required";
    if (!shipping.lastName.trim())  e.lastName  = "Required";
    if (!shipping.email.trim() || !/\S+@\S+\.\S+/.test(shipping.email)) e.email = "Valid email required";
    if (!shipping.phone.trim() || shipping.phone.replace(/\D/g, "").length < 10) e.phone = "Valid 10-digit number required";
    if (!shipping.address.trim()) e.address = "Required";
    if (!shipping.city.trim())    e.city    = "Required";
    if (!shipping.state)          e.state   = "Required";
    if (!shipping.pincode.trim() || !/^\d{6}$/.test(shipping.pincode)) e.pincode = "Valid 6-digit PIN required";
    setShippingErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleShippingNext = () => { if (validateShipping()) setStep("payment"); };
  const handlePaymentNext  = () => setStep("review");

  const handlePlaceOrder = async () => {
    setPaymentError(""); setIsProcessing(true);
    try {
      const itemsPayload = items.map(it => {
        const itemPrice = it.subscriptionInterval === "monthly" ? Math.round(it.variant.price * 0.9) : it.variant.price;
        return {
          productName: it.subscriptionInterval === "monthly" ? `${it.product.name} (Monthly Subscription)` : it.product.name,
          productSlug: it.product.slug,
          quantity: it.quantity, price: Math.round(itemPrice * 100),
          total: Math.round(itemPrice * 100) * it.quantity,
          variantDetails: { weight: it.variant.weight, weightUnit: it.variant.weightUnit },
        };
      });
      const createRes = await fetch("/api/orders/create", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: `${shipping.firstName} ${shipping.lastName}`.trim(),
          guestEmail: shipping.email,
          guestPhone: `+91${shipping.phone.replace(/\D/g, "").slice(-10)}`,
          shippingAddress: {
            line1: shipping.address, line2: shipping.landmark || undefined,
            city: shipping.city, state: shipping.state,
            pincode: shipping.pincode, country: "India",
          },
          subtotal: Math.round(subtotal * 100), shippingCost: Math.round(shippingFee * 100),
          total: Math.round(total * 100), paymentMethod: payment.method, items: itemsPayload,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.success) {
        setIsProcessing(false); setPaymentError(createData.error || "Failed to create order"); return;
      }
      const orderRef = createData.orderNumber || orderNumber;
      setActualOrderNumber(orderRef);

      const orderData = {
        orderNumber: orderRef,
        total,
        items: [...items],
        shipping: { ...shipping },
        payment: { ...payment },
        subtotal,
        shippingFee,
        giftFee,
        codFee,
        discount,
        savings,
        appliedCoupon: appliedCoupon ? { code: appliedCoupon.code, label: appliedCoupon.label } : null,
      };
      
      if (payment.method === "cod") {
        setCompletedOrder(orderData);
        setIsProcessing(false);
        clearCart();
        setStep("success");
        return;
      }

      const result = await pay({
        amount: createData.total, receipt: orderRef,
        internalOrderId: createData.orderId,
        customerName: `${shipping.firstName} ${shipping.lastName}`.trim(),
        customerEmail: shipping.email,
        customerPhone: `+91${shipping.phone.replace(/\D/g, "").slice(-10)}`,
        description: `ValleyNuts order — ${totalItems} item${totalItems !== 1 ? "s" : ""}`,
      });
      setIsProcessing(false);
      if (result.success) {
        setCompletedOrder(orderData);
        clearCart();
        setStep("success");
      }
      else { setPaymentError(result.error || "Payment failed. Please try again."); }
    } catch (err) {
      console.error("Place order error:", err);
      setIsProcessing(false); setPaymentError("Network error while creating order.");
    }
  };

  // ── Auth / empty guards ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-3 border-terracotta/20 border-t-terracotta animate-spin" />
          <p className="text-sm font-medium text-muted-foreground">Loading checkout…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center text-center px-4 py-16">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }}
          className="h-24 w-24 rounded-3xl bg-gradient-to-br from-terracotta/12 to-amber-100/60 border border-earth/12 flex items-center justify-center mb-6 shadow-xl shadow-terracotta/8">
          <Lock className="h-12 w-12 text-terracotta/50" />
        </motion.div>
        <h1 className="text-2xl font-black text-walnut mb-2">Sign in to checkout</h1>
        <p className="text-muted-foreground mb-8 max-w-xs leading-relaxed">
          Create a free account or sign in to place your order securely.
        </p>
        <Button onClick={openAuth}
          className="gap-2 rounded-2xl h-12 px-8 text-base font-bold shadow-lg shadow-terracotta/25"
          style={{ background: "linear-gradient(135deg, #c2410c 0%, #a83d12 100%)" }}>
          <User className="h-4 w-4" /> Sign In to Continue
        </Button>
        <Link href="/shop" className="mt-5 text-sm text-muted-foreground hover:text-terracotta transition-colors font-medium">
          ← Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0 && step !== "success") {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center text-center px-4 py-16">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }}
          className="h-24 w-24 rounded-3xl bg-muted/60 flex items-center justify-center mb-6">
          <Package className="h-12 w-12 text-muted-foreground/30" />
        </motion.div>
        <h1 className="text-2xl font-black text-walnut mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8 max-w-xs">Add some products before heading to checkout.</p>
        <Link href="/shop">
          <Button className="gap-2 rounded-2xl h-12 px-8 font-bold shadow-lg shadow-terracotta/20"
            style={{ background: "linear-gradient(135deg, #c2410c 0%, #a83d12 100%)" }}>
            Browse Products <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  if (step === "success") {
    if (completedOrder) {
      return <SuccessScreen {...completedOrder} />;
    }
    return <SuccessScreen orderNumber={actualOrderNumber || orderNumber} total={total} items={items} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* ── Checkout Header ── */}
      <div className="bg-white border-b border-earth/10 sticky top-0 z-20 shadow-sm shadow-walnut/4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-terracotta to-[#7c2d0e] flex items-center justify-center shadow-md shadow-terracotta/30 group-hover:scale-105 transition-transform">
              <span className="text-base">🥜</span>
            </div>
            <span className="font-black text-walnut text-lg tracking-tight">
              ValleyNuts<span className="text-terracotta">.</span>
            </span>
          </Link>

          {/* Centre: step count */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 rounded-full px-3 py-1.5">
            <span className="font-bold text-walnut">Step {stepIndex + 1}</span>
            <span>of</span>
            <span className="font-bold text-walnut">{STEPS.length}</span>
            <span>—</span>
            <span className="text-walnut font-semibold">{STEPS[stepIndex]?.label}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-sage">
            <div className="h-5 w-5 rounded-full bg-sage/12 flex items-center justify-center">
              <Lock className="h-3 w-3" />
            </div>
            Secure Checkout
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-7">
          <Link href="/" className="hover:text-walnut transition-colors font-medium">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="hover:text-walnut transition-colors font-medium">Shop</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-walnut font-bold">Checkout</span>
        </div>

        {/* ── Premium Step Tracker ── */}
        <div className="flex items-center mb-10 w-full max-w-2xl">
          {STEPS.map((s, i) => {
            const done    = i < stepIndex;
            const current = i === stepIndex;
            return (
              <div key={s.id} className="flex items-center flex-1 last:flex-none">
                <button
                  onClick={() => done ? setStep(s.id) : undefined}
                  className={`flex items-center gap-3 ${done ? "cursor-pointer" : "cursor-default text-left"} focus:outline-none`}
                >
                  <motion.div
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center text-sm font-black transition-all duration-300 ${
                      done
                        ? "bg-sage text-white shadow-md shadow-sage/30"
                        : current
                        ? "text-white shadow-lg shadow-terracotta/35"
                        : "bg-muted text-muted-foreground"
                    }`}
                    style={current ? { background: "linear-gradient(135deg, #c2410c, #a83d12)" } : {}}
                    animate={current ? { scale: [1, 1.06, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {done ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                  </motion.div>
                  <div className="hidden sm:block text-left">
                    <p className={`text-sm font-extrabold leading-none ${current ? "text-walnut" : done ? "text-sage" : "text-muted-foreground"}`}>
                      {s.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
                  </div>
                </button>
                {i < STEPS.length - 1 && (
                  <div className="flex-1 mx-4 h-1 rounded-full overflow-hidden bg-earth/12">
                    <motion.div
                      className="h-full bg-gradient-to-r from-sage to-emerald-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: done ? "100%" : "0%" }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Main Grid ── */}
        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8 items-start">
          {/* Left: Form steps */}
          <div className="lg:col-span-3 space-y-4">
            <AnimatePresence mode="wait">
              {step === "shipping" && (
                <motion.div key="shipping"
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}>
                  <ShippingStep form={shipping} setForm={setShippingForm} errors={shippingErrors} onNext={handleShippingNext} states={INDIAN_STATES} />
                </motion.div>
              )}
              {step === "payment" && (
                <motion.div key="payment"
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}>
                  <PaymentStep
                    onNext={handlePaymentNext}
                    onBack={() => setStep("shipping")}
                    total={total}
                    selectedMethod={payment.method}
                    setSelectedMethod={(method: PaymentMethod) => setPayment({ method })}
                  />
                </motion.div>
              )}
              {step === "review" && (
                <motion.div key="review"
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}>
                  <ReviewStep
                    shipping={shipping} payment={payment}
                    onBack={() => setStep("payment")} onPlace={handlePlaceOrder}
                    total={total}
                    onEditShipping={() => setStep("shipping")}
                    onEditPayment={() => setStep("payment")}
                    isProcessing={isProcessing} paymentError={paymentError}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Order Sidebar */}
          <div className="lg:col-span-2">
            <OrderSidebar
              items={items} subtotal={subtotal} shippingFee={shippingFee}
              giftFee={giftFee} codFee={codFee} discount={discount} total={total}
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
