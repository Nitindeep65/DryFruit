"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Shield, X } from "lucide-react";

/** The sample lab certificate behind the "view report" button. */
export function LabReport({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Modal Content */}
          <motion.div
            className="relative bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-earth/10 overflow-hidden"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-muted flex items-center justify-center hover:bg-black/5"
            >
              <X className="h-4 w-4 text-walnut" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Shield className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-walnut">Lab Testing Certificate</h3>
                <p className="text-xs text-muted-foreground">Sample Report · Batch #VN-2026-A</p>
              </div>
            </div>
            <div className="space-y-3 text-xs sm:text-sm border border-earth/10 rounded-2xl p-4 bg-muted/30">
              <div className="flex justify-between border-b border-earth/6 pb-2">
                <span className="font-semibold text-walnut">Parameter</span>
                <span className="font-semibold text-walnut">Result</span>
              </div>
              <div className="flex justify-between">
                <span>Moisture Content</span>
                <span className="text-emerald-700 font-bold">4.2% (Pass)</span>
              </div>
              <div className="flex justify-between">
                <span>Aflatoxins (B1, B2, G1, G2)</span>
                <span className="text-emerald-700 font-bold">Not Detected (Pass)</span>
              </div>
              <div className="flex justify-between">
                <span>Pesticide Residue (34+ tested)</span>
                <span className="text-emerald-700 font-bold">Not Detected (Pass)</span>
              </div>
              <div className="flex justify-between">
                <span>Heavy Metals (Pb, Cd, As)</span>
                <span className="text-emerald-700 font-bold">Below limit (Pass)</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-normal">
              ValleyNuts certifies that every single batch is verified by NABL-accredited third-party laboratories. You can download the full sample certificate below.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="/lab-report-sample.pdf"
                target="_blank"
                className="flex-1 text-center py-2.5 bg-walnut hover:bg-walnut/90 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all"
              >
                Download PDF Report
              </a>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 border border-earth/20 hover:bg-muted text-walnut text-xs sm:text-sm font-bold rounded-xl transition-all"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
