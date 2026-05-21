"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Phone, ChevronRight, ArrowLeft,
  CheckCircle2, Loader2, AlertCircle, Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";

// Google "G" SVG icon (no lucide equivalent)
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export function AuthModal() {
  const {
    isAuthOpen, authStep, closeAuth,
    signInWithGoogle, sendOtp, verifyOtp,
    authError, clearAuthError,
  } = useAuth();

  const [phone, setPhone]         = useState("");
  const [otp, setOtp]             = useState("");
  const [showPhone, setShowPhone] = useState(false);

  // Reset local state when modal opens/closes
  useEffect(() => {
    if (!isAuthOpen) { setPhone(""); setOtp(""); setShowPhone(false); }
  }, [isAuthOpen]);

  const handleSendOtp = async () => {
    const digits = phone.replace(/\D/g, "");
    const formatted = phone.trim().startsWith("+") ? phone.trim() : `+91${digits}`;
    await sendOtp(formatted);
  };

  const handleClose = () => { clearAuthError(); closeAuth(); };

  // Determine which "local" step to show when authStep === "method"
  const localStep: string =
    authStep === "method" && showPhone ? "phone-entry" :
    authStep;

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[300]"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed inset-0 z-[301] flex items-center justify-center px-4"
          >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">

              {/* ── Top brand strip ── */}
              <div className="relative bg-walnut px-6 pt-7 pb-8">
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-3 mb-5">
                  <div className="h-10 w-10 rounded-xl bg-terracotta flex items-center justify-center shadow-lg">
                    <span className="text-xl">🥜</span>
                  </div>
                  <span className="text-xl font-bold text-white tracking-tight">
                    ValleyNuts<span className="text-terracotta">.</span>
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-white leading-tight">
                  {localStep === "otp-entry" ? "Verify your number" :
                   localStep === "phone-entry" ? "Enter your phone" :
                   authStep === "success" ? "Welcome back!" :
                   "Sign in to continue"}
                </h2>
                <p className="text-white/50 text-sm mt-1">
                  {localStep === "otp-entry" ? `OTP sent to +91 ${phone}` :
                   localStep === "phone-entry" ? "We'll send a 6-digit code to verify" :
                   authStep === "success" ? "You're all set." :
                   "Access your orders, wishlist & more"}
                </p>
              </div>

              {/* ── Form area ── */}
              <div className="px-6 py-6 space-y-4">

                {/* Loading */}
                {authStep === "loading" && (
                  <div className="flex flex-col items-center py-6 gap-3">
                    <div className="h-12 w-12 rounded-full border-2 border-terracotta/20 border-t-terracotta animate-spin" />
                    <p className="text-sm text-muted-foreground font-medium">Please wait…</p>
                  </div>
                )}

                {/* Success */}
                {authStep === "success" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center py-6 gap-3"
                  >
                    <div className="h-16 w-16 rounded-full bg-sage/10 border-2 border-sage/30 flex items-center justify-center">
                      <CheckCircle2 className="h-8 w-8 text-sage" />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">You&apos;re signed in successfully.</p>
                  </motion.div>
                )}

                {/* Method choice */}
                {localStep === "method" && (
                  <div className="space-y-3">
                    {authError && <ErrorBanner message={authError} />}

                    {/* Google */}
                    <button
                      onClick={signInWithGoogle}
                      className="w-full flex items-center gap-4 border border-earth/15 rounded-2xl px-4 py-3.5 hover:bg-muted/40 hover:border-earth/30 transition-all group text-left"
                    >
                      <div className="h-9 w-9 rounded-xl bg-white border border-earth/15 shadow-sm flex items-center justify-center shrink-0">
                        <GoogleIcon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-walnut">Continue with Google</p>
                        <p className="text-xs text-muted-foreground">Fast & secure sign-in</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-walnut shrink-0 transition-colors" />
                    </button>

                    <div className="flex items-center gap-3 py-1">
                      <div className="flex-1 h-px bg-earth/10" />
                      <span className="text-xs text-muted-foreground font-medium">or</span>
                      <div className="flex-1 h-px bg-earth/10" />
                    </div>

                    {/* Phone */}
                    <button
                      onClick={() => { clearAuthError(); setShowPhone(true); }}
                      className="w-full flex items-center gap-4 border border-earth/15 rounded-2xl px-4 py-3.5 hover:bg-muted/40 hover:border-earth/30 transition-all group text-left"
                    >
                      <div className="h-9 w-9 rounded-xl bg-terracotta/8 border border-terracotta/15 flex items-center justify-center shrink-0">
                        <Smartphone className="h-5 w-5 text-terracotta" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-walnut">Continue with Phone</p>
                        <p className="text-xs text-muted-foreground">OTP on your Indian number</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-walnut shrink-0 transition-colors" />
                    </button>

                    {/* Trust badges */}
                    <div className="flex items-center justify-center gap-4 pt-2">
                      {["🔒 Secure", "✅ No spam", "🚀 Instant"].map(b => (
                        <span key={b} className="text-[10px] text-muted-foreground font-medium">{b}</span>
                      ))}
                    </div>

                    <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
                      By continuing you agree to our{" "}
                      <span className="underline cursor-pointer hover:text-walnut transition-colors">Terms</span> &amp;{" "}
                      <span className="underline cursor-pointer hover:text-walnut transition-colors">Privacy Policy</span>.
                    </p>
                  </div>
                )}

                {/* Phone entry */}
                {localStep === "phone-entry" && (
                  <div className="space-y-4">
                    <button
                      onClick={() => { setShowPhone(false); clearAuthError(); }}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-walnut transition-colors font-medium"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </button>

                    {authError && <ErrorBanner message={authError} />}

                    <div className="flex gap-2">
                      <div className="flex items-center gap-2 px-3 h-11 border border-earth/20 rounded-xl bg-muted/30 text-sm font-semibold text-walnut shrink-0">
                        🇮🇳 <span className="text-muted-foreground">+91</span>
                      </div>
                      <Input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="98765 43210"
                        className="h-11 text-sm border-earth/20 focus:border-terracotta rounded-xl flex-1 font-medium tracking-wide"
                        onKeyDown={e => e.key === "Enter" && phone.length === 10 && handleSendOtp()}
                        autoFocus
                      />
                    </div>

                    <Button
                      onClick={handleSendOtp}
                      disabled={phone.replace(/\D/g, "").length < 10}
                      className="w-full bg-walnut hover:bg-walnut/90 h-11 rounded-xl text-sm font-semibold gap-2"
                    >
                      <Phone className="h-4 w-4" /> Send OTP
                    </Button>
                  </div>
                )}

                {/* OTP entry */}
                {localStep === "otp-entry" && (
                  <div className="space-y-4">
                    {authError && <ErrorBanner message={authError} />}

                    <div className="relative">
                      <Input
                        type="text"
                        inputMode="numeric"
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="0 0 0 0 0 0"
                        className="h-14 text-center text-2xl tracking-[0.6em] border-earth/20 focus:border-terracotta rounded-xl font-mono font-bold"
                        onKeyDown={e => e.key === "Enter" && otp.length === 6 && verifyOtp(otp)}
                        autoFocus
                      />
                      {otp.length === 6 && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <CheckCircle2 className="h-5 w-5 text-sage" />
                        </div>
                      )}
                    </div>

                    {/* Progress dots */}
                    <div className="flex justify-center gap-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className={`h-1.5 w-6 rounded-full transition-all duration-200 ${
                          i < otp.length ? "bg-terracotta" : "bg-earth/15"
                        }`} />
                      ))}
                    </div>

                    <Button
                      onClick={() => verifyOtp(otp)}
                      disabled={otp.length < 6}
                      className="w-full bg-walnut hover:bg-walnut/90 h-11 rounded-xl text-sm font-semibold gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Verify & Sign In
                    </Button>

                    <button
                      onClick={() => { setOtp(""); handleSendOtp(); }}
                      className="w-full text-xs text-muted-foreground hover:text-terracotta transition-colors font-medium"
                    >
                      Didn&apos;t receive it? <span className="underline">Resend OTP</span>
                    </button>
                  </div>
                )}

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
      <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
      <p className="text-xs text-red-600">{message}</p>
    </div>
  );
}
