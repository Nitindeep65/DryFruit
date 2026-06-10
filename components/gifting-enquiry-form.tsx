"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  X, CheckCircle2, Send, Sparkles, Loader2,
  Building2, User, Mail, Phone, Gift, Info
} from "lucide-react";

interface GiftingEnquiryFormProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  occasion: string;
  quantity: string;
  requirements: string;
}

export function GiftingEnquiryForm({ isOpen, onClose }: GiftingEnquiryFormProps) {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    company: "",
    occasion: "Corporate",
    quantity: "25",
    requirements: "",
  });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validate = () => {
    const tempErrors: Partial<FormState> = {};
    if (!form.name.trim()) tempErrors.name = "Name is required";
    if (!form.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      tempErrors.email = "Invalid email address";
    }
    if (!form.phone.trim()) {
      tempErrors.phone = "Phone number is required";
    } else if (form.phone.replace(/\D/g, "").length < 10) {
      tempErrors.phone = "Valid 10-digit number required";
    }
    if (!form.company.trim()) tempErrors.company = "Company name is required";
    if (!form.quantity.trim() || parseInt(form.quantity) <= 0) {
      tempErrors.quantity = "Must be a positive number";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 15 }}
            transition={{ type: "spring", duration: 0.45 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#FAF8F5] border border-earth/15 shadow-2xl z-10 flex flex-col max-h-[90vh]"
          >
            {/* Header branding line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-terracotta via-gold to-sage shrink-0" />

            {/* Header */}
            <div className="px-6 py-5 border-b border-earth/10 flex items-center justify-between shrink-0 bg-white">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-terracotta/12 to-amber-100/40 border border-terracotta/15 flex items-center justify-center shadow-inner">
                  <Gift className="h-5 w-5 text-terracotta" />
                </div>
                <div>
                  <h3 className="text-base font-black text-walnut leading-none">Request Gifting Quote</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">B2B, Festive & Bulk Enquiries</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-xl hover:bg-muted text-muted-foreground hover:text-walnut flex items-center justify-center transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable form or Success */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                {!isSuccess ? (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Two cols for Name & Company */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" /> Full Name <span className="text-terracotta">*</span>
                        </label>
                        <Input
                          value={form.name}
                          onChange={(e) => handleChange("name", e.target.value)}
                          placeholder="Vikram Malhotra"
                          className={`h-10 rounded-xl border-earth/20 focus:border-terracotta bg-white/80 ${errors.name ? "border-red-400 bg-red-50/10 focus:border-red-400" : ""}`}
                        />
                        {errors.name && (
                          <p className="text-[11px] text-red-500 flex items-center gap-1"><Info className="h-3 w-3" /> {errors.name}</p>
                        )}
                      </div>

                      {/* Company */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5" /> Company Name <span className="text-terracotta">*</span>
                        </label>
                        <Input
                          value={form.company}
                          onChange={(e) => handleChange("company", e.target.value)}
                          placeholder="Acme Corp Pvt Ltd"
                          className={`h-10 rounded-xl border-earth/20 focus:border-terracotta bg-white/80 ${errors.company ? "border-red-400 bg-red-50/10 focus:border-red-400" : ""}`}
                        />
                        {errors.company && (
                          <p className="text-[11px] text-red-500 flex items-center gap-1"><Info className="h-3 w-3" /> {errors.company}</p>
                        )}
                      </div>
                    </div>

                    {/* Two cols for Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Email */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" /> Work Email <span className="text-terracotta">*</span>
                        </label>
                        <Input
                          type="email"
                          value={form.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          placeholder="vikram@acme.com"
                          className={`h-10 rounded-xl border-earth/20 focus:border-terracotta bg-white/80 ${errors.email ? "border-red-400 bg-red-50/10 focus:border-red-400" : ""}`}
                        />
                        {errors.email && (
                          <p className="text-[11px] text-red-500 flex items-center gap-1"><Info className="h-3 w-3" /> {errors.email}</p>
                        )}
                      </div>

                      {/* Phone */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" /> Phone Number <span className="text-terracotta">*</span>
                        </label>
                        <Input
                          value={form.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="+91 98765 43210"
                          className={`h-10 rounded-xl border-earth/20 focus:border-terracotta bg-white/80 ${errors.phone ? "border-red-400 bg-red-50/10 focus:border-red-400" : ""}`}
                        />
                        {errors.phone && (
                          <p className="text-[11px] text-red-500 flex items-center gap-1"><Info className="h-3 w-3" /> {errors.phone}</p>
                        )}
                      </div>
                    </div>

                    {/* Occasion & Quantity */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Occasion */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider">Occasion</label>
                        <select
                          value={form.occasion}
                          onChange={(e) => handleChange("occasion", e.target.value)}
                          className="w-full h-10 rounded-xl border border-earth/20 text-sm px-3 bg-white/80 focus:outline-none focus:ring-1 focus:ring-terracotta/20 focus:border-terracotta transition-colors"
                        >
                          <option value="Corporate">Corporate Gifting</option>
                          <option value="Diwali">Diwali / Festive</option>
                          <option value="Eid">Eid Celebrations</option>
                          <option value="Wedding">Weddings & Banquets</option>
                          <option value="Other">Other Occasions</option>
                        </select>
                      </div>

                      {/* Quantity */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider">Estimated Boxes <span className="text-terracotta">*</span></label>
                        <Input
                          type="number"
                          value={form.quantity}
                          onChange={(e) => handleChange("quantity", e.target.value)}
                          placeholder="50"
                          min="10"
                          className={`h-10 rounded-xl border-earth/20 focus:border-terracotta bg-white/80 ${errors.quantity ? "border-red-400 bg-red-50/10 focus:border-red-400" : ""}`}
                        />
                        {errors.quantity && (
                          <p className="text-[11px] text-red-500 flex items-center gap-1"><Info className="h-3 w-3" /> {errors.quantity}</p>
                        )}
                      </div>
                    </div>

                    {/* Requirements */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-walnut/60 uppercase tracking-wider">Specific Requirements (Optional)</label>
                      <textarea
                        value={form.requirements}
                        onChange={(e) => handleChange("requirements", e.target.value)}
                        placeholder="E.g., custom branding on box lid, budget range per box, customized card message..."
                        className="w-full text-sm border border-earth/20 rounded-xl px-3 py-2.5 resize-none h-24 focus:outline-none focus:border-terracotta transition-colors bg-white/80"
                      />
                    </div>

                    {/* Disclaimer / Notice */}
                    <div className="rounded-xl bg-gradient-to-br from-amber-50/50 to-cream/30 border border-amber-100 p-3 flex gap-2">
                      <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-muted-foreground leading-normal">
                        Bulk orders of 10+ boxes qualify for standard tiered volume discounts. Orders above 50+ boxes include custom branding options.
                      </p>
                    </div>

                    {/* CTA Button */}
                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-12 text-sm font-bold rounded-2xl gap-2 shadow-lg shadow-terracotta/25 relative overflow-hidden bg-terracotta hover:bg-terracotta/90"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Sending Enquiry...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Submit Quote Request
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    className="flex flex-col items-center justify-center text-center py-12 px-4"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className="h-16 w-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-6 shadow-sm"
                    >
                      <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    </motion.div>
                    <h4 className="text-xl font-black text-walnut mb-2">Enquiry Submitted! 🎉</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">
                      Thank you, <span className="font-bold text-walnut">{form.name}</span>! Our corporate account manager will review your request and get back to you at <span className="font-semibold text-walnut">{form.email}</span> within 2 hours with customized pricing and design options.
                    </p>
                    <Button
                      onClick={onClose}
                      className="rounded-2xl px-8 bg-walnut hover:bg-walnut/90 font-bold"
                    >
                      Done
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
