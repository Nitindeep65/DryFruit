"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── CMS Types ───────────────────────────────────────────────────────────────

export interface HeroContent {
  id: number;
  key: string;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  imageUrl: string | null;
  badgeText: string | null;
  isActive: boolean;
  updatedAt: string;
}

export interface Stat {
  id: number;
  key: string;
  value: string;
  label: string;
  suffix: string | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface Feature {
  id: number;
  icon: string;
  title: string;
  description: string | null;
  section: string;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface TrustBadge {
  id: number;
  icon: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface QualityContent {
  id: number;
  key: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  steps: Array<{ step: string; label: string }> | null;
  isActive: boolean;
  updatedAt: string;
}

export interface QualityStat {
  id: number;
  key: string;
  value: string;
  label: string;
  sub: string | null;
  icon: string | null;
  isActive: boolean;
  isHighlighted: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface CtaContent {
  id: number;
  key: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  isActive: boolean;
  updatedAt: string;
}

// ─── CMS Store ───────────────────────────────────────────────────────────────

interface CmsStore {
  // Content
  hero: HeroContent[];
  stats: Stat[];
  features: Feature[];
  trustBadges: TrustBadge[];
  quality: QualityContent[];
  qualityStats: QualityStat[];
  cta: CtaContent[];
  
  // Loading states
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchAllContent: () => Promise<void>;
  updateHero: (id: number, data: Partial<HeroContent>) => Promise<boolean>;
  updateStat: (id: number, data: Partial<Stat>) => Promise<boolean>;
  updateFeature: (id: number, data: Partial<Feature>) => Promise<boolean>;
  updateTrustBadge: (id: number, data: Partial<TrustBadge>) => Promise<boolean>;
  updateQuality: (id: number, data: Partial<QualityContent>) => Promise<boolean>;
  updateQualityStat: (id: number, data: Partial<QualityStat>) => Promise<boolean>;
  updateCta: (id: number, data: Partial<CtaContent>) => Promise<boolean>;
  
  // Content helpers
  getHeroByKey: (key: string) => HeroContent | undefined;
  getStats: () => Stat[];
  getFeaturesBySection: (section: string) => Feature[];
  getQualityByKey: (key: string) => QualityContent | undefined;
  getCtaByKey: (key: string) => CtaContent | undefined;
}

export const useCmsStore = create<CmsStore>()(
  persist(
    (set, get) => ({
      hero: [],
      stats: [],
      features: [],
      trustBadges: [],
      quality: [],
      qualityStats: [],
      cta: [],
      isLoading: false,
      error: null,

      fetchAllContent: async () => {
        set({ isLoading: true, error: null });
        try {
          const res = await fetch("/api/cms?section=all");
          const data = await res.json();
          
          if (data.success && data.data) {
            set({
              hero: data.data.hero || [],
              stats: data.data.stats || [],
              features: data.data.features || [],
              trustBadges: data.data.trustBadges || [],
              quality: data.data.quality || [],
              qualityStats: data.data.qualityStats || [],
              cta: data.data.cta || [],
              isLoading: false
            });
          } else {
            set({ isLoading: false, error: "Failed to load content" });
          }
        } catch (err) {
          console.error("Failed to fetch CMS content:", err);
          set({ isLoading: false, error: "Failed to load content" });
        }
      },

      updateHero: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/hero/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update hero:", err);
          return false;
        }
      },

      updateStat: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/stats/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update stat:", err);
          return false;
        }
      },

      updateFeature: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/features/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update feature:", err);
          return false;
        }
      },

      updateTrustBadge: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/trust-badges/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update trust badge:", err);
          return false;
        }
      },

      updateQuality: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/quality/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update quality:", err);
          return false;
        }
      },

      updateQualityStat: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/quality-stats/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update quality stat:", err);
          return false;
        }
      },

      updateCta: async (id, data) => {
        try {
          const res = await fetch(`/api/cms/cta/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            await get().fetchAllContent();
            return true;
          }
          return false;
        } catch (err) {
          console.error("Failed to update CTA:", err);
          return false;
        }
      },

      // Content helpers
      getHeroByKey: (key) => {
        return get().hero.find((h) => h.key === key && h.isActive);
      },
      getStats: () => {
        return get().stats.filter((s) => s.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
      },
      getFeaturesBySection: (section) => {
        return get().features
          .filter((f) => f.section === section && f.isActive)
          .sort((a, b) => a.sortOrder - b.sortOrder);
      },
      getQualityByKey: (key) => {
        return get().quality.find((q) => q.key === key && q.isActive);
      },
      getCtaByKey: (key) => {
        return get().cta.find((c) => c.key === key && c.isActive);
      }
    }),
    { name: "valleynuts-cms" }
  )
);
