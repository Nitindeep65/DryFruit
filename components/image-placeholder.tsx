"use client";
import { useState, useEffect } from "react";

interface ImagePlaceholderProps {
  category: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const categoryConfig: Record<string, { emoji: string; gradient: string }> = {
  nuts: {
    emoji: "🥜",
    gradient: "from-amber-100 via-orange-50 to-yellow-100",
  },
  "dried-fruits": {
    emoji: "🍇",
    gradient: "from-purple-100 via-pink-50 to-rose-100",
  },
  seeds: {
    emoji: "🌱",
    gradient: "from-green-100 via-emerald-50 to-teal-100",
  },
  mixes: {
    emoji: "🥣",
    gradient: "from-orange-100 via-amber-50 to-yellow-100",
  },
  "nut-butters": {
    emoji: "🫙",
    gradient: "from-stone-100 via-neutral-50 to-zinc-100",
  },
  "gift-boxes": {
    emoji: "🎁",
    gradient: "from-red-100 via-rose-50 to-pink-100",
  },
};

const sizeConfig = {
  sm: "text-4xl",
  md: "text-6xl",
  lg: "text-8xl",
  xl: "text-9xl",
};

export function ImagePlaceholder({ category, size = "md", className = "" }: ImagePlaceholderProps) {
  const config = categoryConfig[category] || categoryConfig.nuts;
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 60);
    return () => clearTimeout(t);
  }, []);

  if (!loaded) {
    return (
      <div className={`w-full h-full bg-muted animate-pulse rounded-lg ${className}`} />
    );
  }

  return (
    <div
      className={`w-full h-full bg-linear-to-br ${config.gradient} flex items-center justify-center ${className}`}
    >
      <span className={`${sizeConfig[size]} drop-shadow-lg filter`}>
        {config.emoji}
      </span>
    </div>
  );
}

export function ProductImagePlaceholder({ category }: { category: string }) {
  const config = categoryConfig[category] || categoryConfig.nuts;
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  if (!loaded) {
    return (
      <div className="absolute inset-0 bg-muted">
        {/* shimmer sweep */}
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-linear-to-r from-transparent via-white/40 to-transparent" />
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 bg-linear-to-br ${config.gradient}`}>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-6xl drop-shadow-md">{config.emoji}</span>
      </div>
      <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-white/20" />
      <div className="absolute bottom-8 left-8 w-12 h-12 rounded-full bg-white/10" />
    </div>
  );
}
