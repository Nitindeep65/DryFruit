"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface QualityContent {
  id: number;
  key: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  steps: Array<{ step: string; label: string }> | null;
  isActive: boolean;
}

interface QualityStat {
  id: number;
  key: string;
  value: string;
  label: string;
  sub: string | null;
  icon: string | null;
  isActive: boolean;
  isHighlighted: boolean;
  sortOrder: number;
}

interface TrustBadge {
  id: number;
  icon: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
}

export function QualitySection() {
  const [content, setContent] = useState<QualityContent | null>(null);
  const [stats, setStats] = useState<QualityStat[]>([]);
  const [badges, setBadges] = useState<TrustBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      try {
        const res = await fetch("/api/cms?section=quality");
        const data = await res.json();
        
        if (data.success) {
          const qualityData = data.data.quality?.find((q: QualityContent) => q.key === "main" && q.isActive) 
            || data.data.quality?.[0];
          setContent(qualityData);
          setStats(data.data.qualityStats?.filter((s: QualityStat) => s.isActive).sort((a: QualityStat, b: QualityStat) => a.sortOrder - b.sortOrder) || []);
          setBadges(data.data.trustBadges?.filter((b: TrustBadge) => b.isActive).sort((a: TrustBadge, b: TrustBadge) => a.sortOrder - b.sortOrder) || []);
        }
      } catch (err) {
        console.error("Failed to fetch quality content:", err);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchContent();
  }, []);

  if (isLoading) {
    return (
      <section className="py-16 sm:py-20 lg:py-28 bg-walnut">
        <div className="container mx-auto px-4">
          <div className="animate-pulse text-cream/30 text-center">Loading...</div>
        </div>
      </section>
    );
  }

  // Split headline for styling
  const headlineParts = content?.headline ? content.headline.split('.') : ["Every Batch Tested", "Every Standard Met"];
  const firstPart = headlineParts[0] || "Every Batch Tested";
  const secondPart = headlineParts[1] || "Every Standard Met";

  return (
    <section className="py-16 sm:py-20 lg:py-28 bg-walnut relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-terracotta/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/8 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(180,90,40,0.12)_0%,_transparent_60%)]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24 items-center">

          {/* Left — content */}
          <div>
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-1.5">
                <span className="h-px w-6 bg-gold/60" />
                <span className="h-px w-3 bg-gold/30" />
              </div>
              <span className="text-gold/80 text-xs font-bold tracking-[0.2em] uppercase">
                {content?.eyebrow || "Certified Quality"}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] mb-6">
              {firstPart.trim()}
              <span className="block text-terracotta mt-2">{secondPart.trim()}</span>
            </h2>

            <p className="text-cream/55 text-sm sm:text-base leading-relaxed mb-10 max-w-md">
              {content?.subheadline || "We source directly from Kashmiri farms and run every batch through independent third-party labs before it ships."}
            </p>

            {/* Quality process steps */}
            {content?.steps && content.steps.length > 0 && (
              <div className="space-y-3 mb-10">
                {content.steps.map((s) => (
                  <div key={s.step} className="flex items-center gap-4">
                    <span className="h-6 w-6 rounded-full bg-terracotta/20 border border-terracotta/40 flex items-center justify-center shrink-0">
                      <span className="text-terracotta text-[10px] font-extrabold">{s.step}</span>
                    </span>
                    <p className="text-cream/70 text-sm">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Cert badges */}
            <div className="grid grid-cols-2 gap-2.5 mb-9">
              {badges.slice(0, 4).map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-white/6 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-200"
                >
                  <span className="text-lg shrink-0">{cert.icon}</span>
                  <div>
                    <p className="text-white text-xs font-bold leading-none">{cert.name}</p>
                    <p className="text-cream/40 text-[10px] mt-0.5 leading-tight">{cert.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {content?.ctaText && (
              <Link href={content.ctaLink || "/why-us"}>
                <Button className="bg-terracotta hover:bg-terracotta/90 text-white px-6 h-11 rounded-xl text-sm font-semibold shadow-lg shadow-terracotta/20 gap-2">
                  {content.ctaText}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>

          {/* Right — stat cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {stats.map((item) => (
              <div
                key={item.id}
                className={`relative rounded-2xl p-5 sm:p-6 border overflow-hidden group transition-all duration-300 ${
                  item.isHighlighted
                    ? "bg-terracotta/25 border-terracotta/40 hover:bg-terracotta/30"
                    : "bg-white/6 border-white/10 hover:bg-white/10 hover:border-white/20"
                }`}
              >
                {item.isHighlighted && (
                  <div className="absolute inset-0 bg-terracotta/10 blur-xl rounded-2xl pointer-events-none" />
                )}
                <span className="text-2xl sm:text-3xl mb-4 block relative z-10">{item.icon || "✅"}</span>
                <p className="text-2xl sm:text-4xl font-black text-white leading-none mb-1.5 relative z-10 tracking-tight">
                  {item.value}
                </p>
                <p className="text-cream/90 text-sm font-semibold relative z-10">{item.label}</p>
                {item.sub && (
                  <p className="text-cream/40 text-xs mt-1 relative z-10 leading-tight">{item.sub}</p>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
