import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CertificationsSection() {
  return (
    <section className="py-20 sm:py-24 lg:py-32 bg-walnut relative overflow-hidden">
      {/* Rich layered background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-terracotta/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold/6 rounded-full blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_70%_20%,_rgba(180,90,40,0.1)_0%,_transparent_70%)]" />
        {/* Subtle grid texture */}
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 xl:gap-28 items-center">

          {/* Left — content */}
          <div>
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gold/10 border border-gold/20 mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              <span className="text-gold text-[11px] font-bold tracking-[0.18em] uppercase">Certifying Quality</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-white leading-[1.08] mb-5 tracking-tight">
              Every Batch<br /> Tested.
              <span className="block text-terracotta mt-1.5">Every Standard Met.</span>
            </h2>

            <p className="text-cream/50 text-sm sm:text-base leading-relaxed mb-10 max-w-[420px]">
              We source directly from Kashmiri farms and run every batch through independent third-party labs before it ships. Not once. Every. Single. Time.
            </p>

            {/* Quality process steps — timeline style */}
            <div className="relative mb-10">
              {/* Vertical connector line */}
              <div className="absolute left-[11px] top-5 bottom-5 w-px bg-gradient-to-b from-terracotta/50 via-terracotta/20 to-transparent" />
              <div className="space-y-4">
                {[
                  { step: "01", label: "Hand-harvested at peak quality" },
                  { step: "02", label: "Farm-level quality inspection" },
                  { step: "03", label: "Independent lab testing for pesticides & heavy metals" },
                  { step: "04", label: "FSSAI compliance check before dispatch" },
                ].map((s) => (
                  <div key={s.step} className="flex items-center gap-4 group/step">
                    <span className="relative h-6 w-6 rounded-full bg-terracotta/20 border border-terracotta/50 flex items-center justify-center shrink-0 group-hover/step:bg-terracotta/35 group-hover/step:border-terracotta/70 transition-all duration-200 z-10">
                      <span className="text-terracotta text-[9px] font-black">{s.step}</span>
                    </span>
                    <div className="flex items-center gap-2.5 flex-1 px-3.5 py-2.5 rounded-xl bg-white/0 group-hover/step:bg-white/5 border border-transparent group-hover/step:border-white/10 transition-all duration-200">
                      <p className="text-cream/65 text-sm group-hover/step:text-cream/90 transition-colors duration-200">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cert badges — enhanced */}
            <div className="grid grid-cols-2 gap-2 mb-9">
              {[
                { name: "FSSAI", desc: "Food Safety Authority", icon: "🏛️" },
                { name: "ISO 22000", desc: "Food Safety Management", icon: "📋" },
                { name: "HACCP", desc: "Hazard Analysis Certified", icon: "🔬" },
                { name: "GMP", desc: "Good Manufacturing Practice", icon: "🏭" },
              ].map((cert) => (
                <div
                  key={cert.name}
                  className="group/cert relative flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/5 border border-white/8 hover:bg-white/9 hover:border-white/18 transition-all duration-250 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent opacity-0 group-hover/cert:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <div className="h-9 w-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center shrink-0 text-base group-hover/cert:bg-terracotta/20 group-hover/cert:border-terracotta/30 transition-all duration-250">
                    {cert.icon}
                  </div>
                  <div>
                    <p className="text-white text-xs font-bold leading-none tracking-wide">{cert.name}</p>
                    <p className="text-cream/35 text-[10px] mt-1 leading-tight">{cert.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/why-us">
              <Button className="group/btn bg-terracotta hover:bg-terracotta/85 text-white px-7 h-12 rounded-2xl text-sm font-semibold shadow-xl shadow-terracotta/25 gap-2.5 transition-all duration-200 hover:shadow-terracotta/40 hover:scale-[1.02]">
                See Our Quality Process
                <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
              </Button>
            </Link>
          </div>

          {/* Right — stat cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              {
                value: "6-Step",
                label: "Quality Process",
                sub: "Farm to your doorstep",
                icon: "✅",
                accent: true,
              },
              {
                value: "100%",
                label: "Lab Tested",
                sub: "Every single batch",
                icon: "🔬",
                accent: false,
              },
              {
                value: "5+",
                label: "Sourcing Regions",
                sub: "Across Kashmir & Ladakh",
                icon: "🗺️",
                accent: false,
              },
              {
                value: "Zero",
                label: "Preservatives",
                sub: "Always 100% natural",
                icon: "🌿",
                accent: false,
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`relative rounded-3xl p-6 sm:p-7 border overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  item.accent
                    ? "bg-gradient-to-br from-terracotta/30 to-terracotta/15 border-terracotta/40 hover:border-terracotta/60 hover:shadow-terracotta/20"
                    : "bg-gradient-to-br from-white/8 to-white/3 border-white/10 hover:border-white/22 hover:shadow-black/30"
                }`}
              >
                {/* Corner accent glow */}
                {item.accent && (
                  <>
                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-terracotta/30 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-br from-terracotta/10 to-transparent pointer-events-none" />
                  </>
                )}
                {!item.accent && (
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none group-hover:bg-white/8 transition-all duration-300" />
                )}

                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl mb-5 text-xl relative z-10 ${
                  item.accent ? "bg-terracotta/30 border border-terracotta/50" : "bg-white/8 border border-white/12"
                }`}>
                  {item.icon}
                </div>

                <p className="text-3xl sm:text-[2.5rem] font-black text-white leading-none mb-2 relative z-10 tracking-tight">
                  {item.value}
                </p>
                <p className={`text-sm font-bold relative z-10 mb-1 ${item.accent ? "text-cream/95" : "text-cream/80"}`}>
                  {item.label}
                </p>
                <p className="text-cream/35 text-xs relative z-10 leading-snug">{item.sub}</p>

                {/* Bottom shimmer line */}
                <div className={`absolute bottom-0 left-0 right-0 h-px ${item.accent ? "bg-gradient-to-r from-transparent via-terracotta/60 to-transparent" : "bg-gradient-to-r from-transparent via-white/15 to-transparent"}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
