"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import type { Product } from "@/lib/data";
import { toCartItem, type RecommendedProduct } from "@/lib/recommendations";
import { ProductCard } from "@/components/product-card";
import { Section, SectionHeading } from "@/components/site/section";

const titles = {
  personalized: { title: "Picked for you", text: "Based on what you looked at and bought here." },
  reorder: { title: "Buy again", text: "From your earlier orders." },
  trending: { title: "Popular right now", text: undefined },
};

/** A row of products from the shop's own data. Shows nothing until, and unless, there is something to show. */
export function PersonalizedRecommendations({ type, limit = 4 }: { type: keyof typeof titles; limit?: number }) {
  const [products, setProducts] = useState<Product[]>([]);
  const { user, authHeaders } = useAuth();
  const allowed = type === "trending" || !!user;

  useEffect(() => {
    if (!allowed) return;
    let left = false;
    (async () => {
      try {
        const response = await fetch(`/api/recommendations?${new URLSearchParams({ type, limit: String(limit) })}`, {
          headers: await authHeaders(),
        });
        if (!response.ok) return;
        const { recommendations } = (await response.json()) as { recommendations: RecommendedProduct[] };
        if (!left) setProducts(recommendations.map((row) => toCartItem(row).product));
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      }
    })();
    return () => { left = true; };
  }, [allowed, type, limit, authHeaders]);

  if (!allowed || products.length === 0) return null;
  return (
    <Section className="pt-0 sm:pt-0 lg:pt-0">
      <SectionHeading {...titles[type]} />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {products.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}
      </ul>
    </Section>
  );
}
