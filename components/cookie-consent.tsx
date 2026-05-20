"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X, Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const COOKIE_KEY = "df_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      const t = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(COOKIE_KEY, "all");
    setVisible(false);
  };

  const acceptEssential = () => {
    localStorage.setItem(COOKIE_KEY, "essential");
    setVisible(false);
  };

  const dismiss = () => {
    localStorage.setItem(COOKIE_KEY, "dismissed");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm z-[200]"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-earth/10 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
                  <Cookie className="h-4 w-4 text-terracotta" />
                </div>
                <span className="text-sm font-bold text-walnut">Cookies & Privacy</span>
              </div>
              <button
                onClick={dismiss}
                className="h-6 w-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-walnut hover:bg-muted transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="px-4 pb-2">
              <p className="text-xs text-muted-foreground leading-relaxed">
                We use cookies to enhance your browsing experience, remember your cart, and
                analyse site traffic. Your privacy matters to us.{" "}
                <Link href="#" className="text-terracotta hover:underline">Learn more</Link>
              </p>
            </div>

            {/* Details toggle */}
            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="px-4 pb-2 space-y-2"
              >
                {[
                  { label: "Essential", desc: "Cart, session & auth. Always active.", required: true },
                  { label: "Analytics", desc: "Helps us improve the site experience.", required: false },
                  { label: "Marketing", desc: "Personalised offers & ads.", required: false },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-2.5 p-2.5 bg-muted/40 rounded-lg">
                    <div className={`mt-0.5 h-3.5 w-3.5 rounded-full flex-shrink-0 ${item.required ? "bg-sage" : "bg-earth/30"}`} />
                    <div>
                      <p className="text-xs font-semibold text-walnut">{item.label} {item.required && <span className="text-sage">(required)</span>}</p>
                      <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Actions */}
            <div className="px-4 pb-4 pt-1 flex flex-col gap-2">
              <Button
                onClick={accept}
                className="w-full bg-terracotta hover:bg-terracotta/90 h-9 text-sm font-semibold rounded-xl gap-2"
              >
                <Shield className="h-3.5 w-3.5" /> Accept All
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={acceptEssential}
                  className="flex-1 h-8 text-xs rounded-xl border-earth/20"
                >
                  Essential Only
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowDetails(v => !v)}
                  className="flex-1 h-8 text-xs rounded-xl gap-1"
                >
                  <Settings className="h-3 w-3" />
                  {showDetails ? "Hide" : "Customize"}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
