"use client";

import { useState } from "react";
import { ArrowRight, Shield, Award, Leaf, MapPin } from "lucide-react";
import { LabReport } from "./lab-report";

export function DifferenceSection() {
  const [labReportOpen, setLabReportOpen] = useState(false);

  return (
    <>
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-2xl mb-12 sm:mb-16">
            <span className="inline-flex items-center gap-1.5 text-sage text-xs font-bold tracking-widest uppercase mb-4">
              <span className="h-px w-5 bg-sage" /> Why Choose Us
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-walnut leading-tight mb-4">
              The ValleyNuts<br className="hidden sm:block" /> Difference
            </h2>
            <p className="text-walnut/55 text-sm sm:text-base leading-relaxed">
              From the orchards of Kashmir to your doorstep — we cut out every middleman and every shortcut.
            </p>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                icon: Shield,
                tag: "Verified",
                title: "Lab Tested",
                desc: "Every batch goes through independent third-party testing for purity, pesticides, and heavy metals before dispatch.",
                accent: "text-emerald-600",
                bg: "bg-emerald-50",
                border: "hover:border-emerald-200",
                showModalLink: true,
              },
              {
                icon: Leaf,
                tag: "No Additives",
                title: "100% Natural",
                desc: "No preservatives, artificial colours, or sulphur dioxide. What you see is exactly what grows in Kashmir.",
                accent: "text-sage",
                bg: "bg-sage/10",
                border: "hover:border-sage/30",
              },
              {
                icon: MapPin,
                tag: "GI Tagged",
                title: "Direct from Kashmir",
                desc: "Sourced directly from registered Kashmiri farmers in Budgam, Shopian, Kargil, and Pahalgam — zero middlemen.",
                accent: "text-terracotta",
                bg: "bg-terracotta/10",
                border: "hover:border-terracotta/30",
              },
              {
                icon: Award,
                tag: "Export Grade",
                title: "Premium Quality",
                desc: "Only top-grade produce selected — the same standard exported to Europe and the Middle East.",
                accent: "text-amber-600",
                bg: "bg-amber-50",
                border: "hover:border-amber-200",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className={`group relative p-6 sm:p-7 rounded-2xl bg-cream border border-earth/10 ${feature.border} hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between`}
              >
                <div>
                  <div className={`h-11 w-11 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`h-5 w-5 ${feature.accent}`} />
                  </div>
                  <span className={`text-[10px] font-bold tracking-widest uppercase ${feature.accent} mb-2 block`}>{feature.tag}</span>
                  <h3 className="text-base sm:text-lg font-bold text-walnut mb-2">{feature.title}</h3>
                  <p className="text-walnut/50 text-xs sm:text-sm leading-relaxed">{feature.desc}</p>
                </div>
                {feature.showModalLink && (
                  <button
                    onClick={() => setLabReportOpen(true)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-600 transition-colors w-fit border-b border-emerald-700/30 hover:border-emerald-600"
                  >
                    View lab report sample <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <LabReport open={labReportOpen} onClose={() => setLabReportOpen(false)} />
    </>
  );
}
