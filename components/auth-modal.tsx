"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import {
  X, Phone, ChevronRight, ArrowLeft, Shield, Sparkles,
  CheckCircle2, Loader2, AlertCircle, Smartphone, Lock, Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { Separator } from "@/components/ui/separator";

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
  const [rememberMe, setRememberMe] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const shakeControls = useAnimation();
  const otpInputRef = useRef<HTMLInputElement>(null);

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

  // Shake animation on error
  useEffect(() => {
    if (authError) {
      shakeControls.start({
        x: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.4 }
      });
    }
  }, [authError, shakeControls]);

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

              {/* ── Top brand strip with animated gradient ── */}
              <div className="relative bg-walnut px-6 pt-7 pb-8 overflow-hidden">
                {/* Animated background accent */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-terracotta/20 via-walnut to-amber-900/20"
                  animate={{ 
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  style={{ backgroundSize: "200% 200%" }}
                />
                
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors z-10"
                >
                  <X className="h-4 w-4" />
                </button>

                <motion.div 
                  className="flex items-center gap-3 mb-5 relative z-10"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <motion.div 
                    className="h-10 w-10 rounded-xl bg-terracotta flex items-center justify-center shadow-lg"
                    whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <span className="text-xl">🥜</span>
                  </motion.div>
                  <span className="text-xl font-bold text-white tracking-tight">
                    ValleyNuts<span className="text-terracotta">.</span>
                  </span>
                </motion.div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={localStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="relative z-10"
                  >
                    <h2 className="text-2xl font-bold text-white leading-tight">
                      {localStep === "otp-entry" ? "Verify your number" :
                       localStep === "phone-entry" ? "Enter your phone" :
                       authStep === "success" ? "Welcome back!" :
                       "Sign in to continue"}
                    </h2>
                    <p className="text-white/50 text-sm mt-1">
                      {localStep === "otp-entry" ? (
                        <span className="flex items-center gap-1">
                          <Shield className="h-3 w-3" /> OTP sent to +91 {phone}
                        </span>
                      ) :
                       localStep === "phone-entry" ? "We'll send a secure 6-digit code" :
                       authStep === "success" ? "You're all set to explore premium dry fruits" :
                       "Access your orders, wishlist & exclusive offers"}
                    </p>
                  </motion.div>
                </AnimatePresence>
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
                  <motion.div 
                    className="space-y-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <AnimatePresence>
                      {authError && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <ErrorBanner message={authError} />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Google */}
                    <motion.button
                      onClick={signInWithGoogle}
                      className="w-full flex items-center gap-4 border border-earth/15 rounded-2xl px-4 py-3.5 hover:bg-muted/40 hover:border-earth/30 hover:shadow-lg transition-all group text-left relative overflow-hidden"
                      whileHover={{ scale: 1.01, y: -2 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <motion.div 
                        className="h-9 w-9 rounded-xl bg-white border border-earth/15 shadow-sm flex items-center justify-center shrink-0"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        <GoogleIcon className="h-5 w-5" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-walnut">Continue with Google</p>
                        <p className="text-xs text-muted-foreground">Fast & secure sign-in</p>
                      </div>
                      <motion.div
                        initial={{ x: 0 }}
                        whileHover={{ x: 3 }}
                      >
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-walnut shrink-0 transition-colors" />
                      </motion.div>
                    </motion.button>

                    <div className="flex items-center gap-3 py-1">
                      <div className="flex-1 h-px bg-earth/10" />
                      <span className="text-xs text-muted-foreground font-medium">or</span>
                      <div className="flex-1 h-px bg-earth/10" />
                    </div>

                    {/* Phone - Temporarily disabled */}
                    {/* <motion.button
                      onClick={() => { clearAuthError(); setShowPhone(true); }}
                      className="w-full flex items-center gap-4 border border-earth/15 rounded-2xl px-4 py-3.5 hover:bg-muted/40 hover:border-terracotta/30 hover:shadow-lg transition-all group text-left relative overflow-hidden"
                      whileHover={{ scale: 1.01, y: -2 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <motion.div 
                        className="h-9 w-9 rounded-xl bg-terracotta/8 border border-terracotta/15 flex items-center justify-center shrink-0"
                        animate={{ y: [0, -2, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Smartphone className="h-5 w-5 text-terracotta" />
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-walnut">Continue with Phone</p>
                        <p className="text-xs text-muted-foreground">OTP on your Indian number</p>
                      </div>
                      <motion.div
                        initial={{ x: 0 }}
                        whileHover={{ x: 3 }}
                      >
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-terracotta shrink-0 transition-colors" />
                      </motion.div>
                    </motion.button> */}

                    {/* Enhanced Trust badges */}
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      {[
                        { icon: Lock, label: "Secure", color: "text-emerald-600" },
                        { icon: Shield, label: "No Spam", color: "text-blue-600" },
                        { icon: Sparkles, label: "Instant", color: "text-amber-600" },
                      ].map(({ icon: Icon, label, color }) => (
                        <motion.div 
                          key={label}
                          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-muted/30"
                          whileHover={{ scale: 1.05, backgroundColor: "rgba(180, 83, 9, 0.05)" }}
                        >
                          <Icon className={`h-4 w-4 ${color}`} />
                          <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
                        </motion.div>
                      ))}
                    </div>

                    <motion.p 
                      className="text-[10px] text-muted-foreground text-center leading-relaxed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      By continuing you agree to our{" "}
                      <span className="underline cursor-pointer hover:text-walnut transition-colors">Terms</span> &amp;{" "}
                      <span className="underline cursor-pointer hover:text-walnut transition-colors">Privacy Policy</span>.
                    </motion.p>
                  </motion.div>
                )}

                {/* Phone entry */}
                {localStep === "phone-entry" && (
                  <motion.div 
                    className="space-y-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.button
                      onClick={() => { setShowPhone(false); clearAuthError(); }}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-walnut transition-colors font-medium"
                      whileHover={{ x: -3 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </motion.button>

                    <AnimatePresence>
                      {authError && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <ErrorBanner message={authError} />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.div 
                      className="flex gap-2"
                      animate={shakeControls}
                    >
                      <motion.div 
                        className="flex items-center gap-2 px-3 h-11 border border-earth/20 rounded-xl bg-muted/30 text-sm font-semibold text-walnut shrink-0"
                        whileHover={{ scale: 1.02 }}
                      >
                        <motion.span
                          animate={{ rotate: [0, 10, 0] }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                        >
                          🇮🇳
                        </motion.span>
                        <span className="text-muted-foreground">+91</span>
                      </motion.div>
                      <div className="relative flex-1">
                        <Input
                          type="tel"
                          value={phone}
                          onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          onFocus={() => setFocusedInput('phone')}
                          onBlur={() => setFocusedInput(null)}
                          placeholder="98765 43210"
                          className="h-11 text-sm border-earth/20 focus:border-terracotta rounded-xl flex-1 font-medium tracking-wide transition-all"
                          onKeyDown={e => e.key === "Enter" && phone.length === 10 && handleSendOtp()}
                          autoFocus
                        />
                        <AnimatePresence>
                          {focusedInput === 'phone' && (
                            <motion.div
                              className="absolute -bottom-1 left-0 right-0 h-0.5 bg-terracotta rounded-full"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              exit={{ scaleX: 0 }}
                              transition={{ duration: 0.2 }}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>

                    {/* Remember me checkbox */}
                    <motion.div 
                      className="flex items-center gap-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <motion.button
                        onClick={() => setRememberMe(!rememberMe)}
                        className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors ${
                          rememberMe ? "bg-terracotta border-terracotta" : "border-earth/30"
                        }`}
                        whileTap={{ scale: 0.9 }}
                      >
                        {rememberMe && <CheckCircle2 className="h-3 w-3 text-white" />}
                      </motion.button>
                      <span className="text-xs text-muted-foreground">Keep me signed in on this device</span>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: phone.length === 10 ? 1.02 : 1 }}
                      whileTap={{ scale: phone.length === 10 ? 0.98 : 1 }}
                    >
                      <Button
                        onClick={handleSendOtp}
                        disabled={phone.replace(/\D/g, "").length < 10}
                        className="w-full bg-walnut hover:bg-walnut/90 h-11 rounded-xl text-sm font-semibold gap-2 relative overflow-hidden group"
                      >
                        <motion.span
                          className="absolute inset-0 bg-white/10"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.5 }}
                        />
                        <Phone className="h-4 w-4 relative z-10" /> 
                        <span className="relative z-10">Send OTP</span>
                      </Button>
                    </motion.div>

                    <motion.p 
                      className="text-[10px] text-muted-foreground text-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <Shield className="h-3 w-3 inline mr-1" />
                      Your number is encrypted and secure
                    </motion.p>
                  </motion.div>
                )}

                {/* OTP entry */}
                {localStep === "otp-entry" && (
                  <motion.div 
                    className="space-y-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <AnimatePresence>
                      {authError && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <ErrorBanner message={authError} />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.div 
                      className="relative"
                      animate={shakeControls}
                    >
                      <Input
                        ref={otpInputRef}
                        type="text"
                        inputMode="numeric"
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        onFocus={() => setFocusedInput('otp')}
                        onBlur={() => setFocusedInput(null)}
                        placeholder="0 0 0 0 0 0"
                        className="h-14 text-center text-2xl tracking-[0.6em] border-earth/20 focus:border-terracotta rounded-xl font-mono font-bold transition-all"
                        onKeyDown={e => e.key === "Enter" && otp.length === 6 && verifyOtp(otp)}
                        autoFocus
                      />
                      <AnimatePresence>
                        {otp.length === 6 && (
                          <motion.div 
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          >
                            <CheckCircle2 className="h-5 w-5 text-sage" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <AnimatePresence>
                        {focusedInput === 'otp' && (
                          <motion.div
                            className="absolute -bottom-1 left-0 right-0 h-0.5 bg-terracotta rounded-full"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            exit={{ scaleX: 0 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Progress dots with animation */}
                    <div className="flex justify-center gap-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <motion.div 
                          key={i} 
                          className={`h-1.5 w-6 rounded-full ${
                            i < otp.length ? "bg-terracotta" : "bg-earth/15"
                          }`}
                          initial={false}
                          animate={{
                            scale: i < otp.length ? [1, 1.2, 1] : 1,
                            backgroundColor: i < otp.length ? "#c2410c" : "rgba(87, 83, 78, 0.15)"
                          }}
                          transition={{ duration: 0.2 }}
                        />
                      ))}
                    </div>

                    <motion.div
                      whileHover={{ scale: otp.length === 6 ? 1.02 : 1 }}
                      whileTap={{ scale: otp.length === 6 ? 0.98 : 1 }}
                    >
                      <Button
                        onClick={() => verifyOtp(otp)}
                        disabled={otp.length < 6}
                        className="w-full bg-walnut hover:bg-walnut/90 h-11 rounded-xl text-sm font-semibold gap-2 relative overflow-hidden group"
                      >
                        <motion.span
                          className="absolute inset-0 bg-white/10"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.5 }}
                        />
                        <CheckCircle2 className="h-4 w-4 relative z-10" />
                        <span className="relative z-10">Verify & Sign In</span>
                      </Button>
                    </motion.div>

                    <motion.button
                      onClick={() => { setOtp(""); handleSendOtp(); }}
                      className="w-full text-xs text-muted-foreground hover:text-terracotta transition-colors font-medium"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      Didn&apos;t receive it? <span className="underline">Resend OTP</span>
                    </motion.button>
                  </motion.div>
                )}

              </div>

              {/* reCAPTCHA container (invisible) */}
              <div id="recaptcha-container" className="hidden" />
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
