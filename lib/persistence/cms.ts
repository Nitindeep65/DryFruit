import { db, isDatabaseConfigured, sql } from "@/lib/db";
import {
  heroContent,
  stats,
  features,
  trustBadges,
  qualityContent,
  qualityStats,
  ctaContent,
} from "@/lib/schema";
import { readJsonFile, writeJsonFile } from "@/lib/file-store";
import { SWITCHES_ROW } from "@/lib/persistence/festivals";
import { eq, ne, asc, desc } from "drizzle-orm";

export type CmsData = {
  hero: Record<string, unknown>[];
  stats: Record<string, unknown>[];
  features: Record<string, unknown>[];
  trustBadges: Record<string, unknown>[];
  quality: Record<string, unknown>[];
  qualityStats: Record<string, unknown>[];
  cta: Record<string, unknown>[];
};

const FILE = "cms.json";

function ts() {
  return new Date().toISOString();
}

export function defaultCmsData(): CmsData {
  return {
    hero: [
      {
        id: 1,
        key: "main",
        headline: "Premium Dry Fruits From Kashmir",
        subheadline:
          "Lab-tested almonds, walnuts, dates & more. Direct from Kashmiri farms to your doorstep — honest pricing, no middlemen.",
        ctaText: "Shop Now",
        ctaLink: "/shop",
        secondaryCtaText: "Our Story",
        secondaryCtaLink: "/why-us",
        imageUrl: "/hero/hero.jpg",
        badgeText: "FSSAI Certified",
        isActive: true,
        showcase: [
          { productSlug: "kashmiri-almonds", emoji: "🥜", badge: "Bestseller", color: "from-amber-400/20 to-orange-300/10" },
          { productSlug: "kashmiri-walnuts", emoji: "🌰", badge: "Premium", color: "from-stone-400/20 to-amber-300/10" },
          { productSlug: "premium-cashews", emoji: "🌸", badge: "Pure", color: "from-purple-400/20 to-pink-300/10" }
        ],
        updatedAt: ts(),
      },
    ],
    stats: [
      { id: 1, key: "rating", value: "4.8", label: "Avg. Rating", suffix: "★", sortOrder: 1, isActive: true, updatedAt: ts() },
      { id: 2, key: "customers", value: "50,000+", label: "Happy Customers", suffix: "+", sortOrder: 2, isActive: true, updatedAt: ts() },
      { id: 3, key: "orders_week", value: "2,400+", label: "Orders This Week", suffix: "+", sortOrder: 3, isActive: true, updatedAt: ts() },
      { id: 4, key: "products", value: "50+", label: "Premium Products", suffix: "+", sortOrder: 4, isActive: true, updatedAt: ts() },
    ],
    features: [
      { id: 1, icon: "Shield", title: "Lab Tested", description: "100% certified", section: "hero", sortOrder: 1, isActive: true, updatedAt: ts() },
      { id: 2, icon: "Truck", title: "Free Shipping", description: "On orders ₹499+", section: "hero", sortOrder: 2, isActive: true, updatedAt: ts() },
      { id: 3, icon: "Award", title: "Export Quality", description: "Premium grade", section: "hero", sortOrder: 3, isActive: true, updatedAt: ts() },
      { id: 4, icon: "Leaf", title: "100% Natural", description: "No preservatives", section: "hero", sortOrder: 4, isActive: true, updatedAt: ts() },
    ],
    trustBadges: [
      { id: 1, icon: "🏅", name: "FSSAI Certified", description: "Food Safety Standards", sortOrder: 1, isActive: true, updatedAt: ts() },
      { id: 2, icon: "🔬", name: "Lab Tested", description: "Every batch tested", sortOrder: 2, isActive: true, updatedAt: ts() },
      { id: 3, icon: "🌿", name: "GI Tagged", description: "Geographical Indication", sortOrder: 3, isActive: true, updatedAt: ts() },
      // Cash On Delivery removed — payments handled via Razorpay
    ],
    quality: [
      {
        id: 1,
        key: "main",
        eyebrow: "Our Promise",
        headline: "Why Choose ValleyNuts?",
        subheadline:
          "Every product goes through our rigorous 6-step quality process, from farm to your doorstep.",
        ctaText: "Learn More",
        ctaLink: "/why-us",
        steps: null,
        isActive: true,
        updatedAt: ts(),
      },
    ],
    qualityStats: [
      { id: 1, key: "steps", value: "6-Step", label: "Quality Process", sub: "Farm to doorstep", icon: "✅", sortOrder: 1, isHighlighted: true, isActive: true, updatedAt: ts() },
      { id: 2, key: "natural", value: "100%", label: "Natural", sub: "No preservatives", icon: "🌿", sortOrder: 2, isHighlighted: false, isActive: true, updatedAt: ts() },
      { id: 3, key: "tested", value: "Every", label: "Batch Tested", sub: "Lab certified", icon: "🔬", sortOrder: 3, isHighlighted: false, isActive: true, updatedAt: ts() },
      { id: 4, key: "farms", value: "500+", label: "Partner Farms", sub: "Across Kashmir", icon: "🏔️", sortOrder: 4, isHighlighted: false, isActive: true, updatedAt: ts() },
    ],
    cta: [
      {
        id: 1,
        key: "main",
        eyebrow: "Limited Time Offer",
        headline: "Get 15% Off Your First Order",
        subheadline: "Use code KASHMIR15 at checkout. Free shipping on orders above ₹499.",
        ctaText: "Shop Now",
        ctaLink: "/shop",
        secondaryCtaText: "View Offers",
        secondaryCtaLink: "/offers",
        isActive: true,
        updatedAt: ts(),
      },
    ],
  };
}

async function loadFile(): Promise<CmsData> {
  const data = await readJsonFile<CmsData | null>(FILE, null as unknown as CmsData);
  if (!data?.hero?.length) {
    const seeded = defaultCmsData();
    await writeJsonFile(FILE, seeded);
    return seeded;
  }
  return data;
}

async function saveFile(data: CmsData) {
  await writeJsonFile(FILE, data);
}

const TYPE_TO_KEY: Record<string, keyof CmsData> = {
  hero: "hero",
  stat: "stats",
  stats: "stats",
  feature: "features",
  features: "features",
  "trust-badges": "trustBadges",
  trustBadge: "trustBadges",
  quality: "quality",
  "quality-stats": "qualityStats",
  qualityStat: "qualityStats",
  cta: "cta",
};

export async function getCmsContent(section?: string | null, admin = false) {
  if (isDatabaseConfigured && db) {
    const result: CmsData = {
      hero: [],
      stats: [],
      features: [],
      trustBadges: [],
      quality: [],
      qualityStats: [],
      cta: [],
    };

    if (!section || section === "hero" || section === "all") {
      result.hero = admin
        ? await db.select().from(heroContent).where(ne(heroContent.key, SWITCHES_ROW)).orderBy(desc(heroContent.updatedAt))
        : await db.select().from(heroContent).where(eq(heroContent.isActive, true));
      result.stats = admin
        ? await db.select().from(stats).orderBy(asc(stats.sortOrder))
        : await db.select().from(stats).where(eq(stats.isActive, true)).orderBy(asc(stats.sortOrder));
      result.features = admin
        ? await db.select().from(features).orderBy(asc(features.sortOrder))
        : await db.select().from(features).where(eq(features.isActive, true)).orderBy(asc(features.sortOrder));
    }
    if (!section || section === "quality" || section === "all") {
      result.quality = admin
        ? await db.select().from(qualityContent)
        : await db.select().from(qualityContent).where(eq(qualityContent.isActive, true));
      result.qualityStats = admin
        ? await db.select().from(qualityStats).orderBy(asc(qualityStats.sortOrder))
        : await db.select().from(qualityStats).where(eq(qualityStats.isActive, true)).orderBy(asc(qualityStats.sortOrder));
      result.trustBadges = admin
        ? await db.select().from(trustBadges).orderBy(asc(trustBadges.sortOrder))
        : await db.select().from(trustBadges).where(eq(trustBadges.isActive, true)).orderBy(asc(trustBadges.sortOrder));
    }
    if (!section || section === "cta" || section === "all") {
      result.cta = admin
        ? await db.select().from(ctaContent)
        : await db.select().from(ctaContent).where(eq(ctaContent.isActive, true));
    }
    return { data: result, source: "database" as const };
  }

  const file = await loadFile();
  const filterActive = <T extends { isActive?: boolean }>(arr: T[]) =>
    admin ? arr : arr.filter((x) => x.isActive !== false);

  const empty: CmsData = {
    hero: [],
    stats: [],
    features: [],
    trustBadges: [],
    quality: [],
    qualityStats: [],
    cta: [],
  };

  if (section === "hero") {
    return {
      data: {
        ...empty,
        hero: filterActive(file.hero as { isActive?: boolean }[]),
        stats: filterActive(file.stats as { isActive?: boolean }[]),
        features: filterActive(file.features as { isActive?: boolean }[]),
      },
      source: "file" as const,
    };
  }
  if (section === "quality") {
    return {
      data: {
        ...empty,
        quality: filterActive(file.quality as { isActive?: boolean }[]),
        qualityStats: filterActive(file.qualityStats as { isActive?: boolean }[]),
        trustBadges: filterActive(file.trustBadges as { isActive?: boolean }[]),
      },
      source: "file" as const,
    };
  }
  if (section === "cta") {
    return {
      data: { ...empty, cta: filterActive(file.cta as { isActive?: boolean }[]) },
      source: "file" as const,
    };
  }

  return {
    data: {
      hero: filterActive(file.hero as { isActive?: boolean }[]),
      stats: filterActive(file.stats as { isActive?: boolean }[]),
      features: filterActive(file.features as { isActive?: boolean }[]),
      trustBadges: filterActive(file.trustBadges as { isActive?: boolean }[]),
      quality: filterActive(file.quality as { isActive?: boolean }[]),
      qualityStats: filterActive(file.qualityStats as { isActive?: boolean }[]),
      cta: filterActive(file.cta as { isActive?: boolean }[]),
    },
    source: "file" as const,
  };
}

export async function seedCms() {
  const seeded = defaultCmsData();
  await saveFile(seeded);
  if (isDatabaseConfigured && db && sql) {
    return { useSql: true, data: seeded };
  }
  return { useSql: false, data: seeded };
}

export async function updateCmsItem(type: string, id: number, body: Record<string, unknown>) {
  const collectionKey = TYPE_TO_KEY[type];
  if (!collectionKey) throw new Error("Invalid CMS type");

  if (isDatabaseConfigured && db) {
    const tableMap = {
      hero: heroContent,
      stats: stats,
      features: features,
      trustBadges: trustBadges,
      quality: qualityContent,
      qualityStats: qualityStats,
      cta: ctaContent,
    } as const;
    const table = tableMap[collectionKey as keyof typeof tableMap];
    const updateData = { ...body, updatedAt: new Date() };
    const [updated] = await db.update(table).set(updateData).where(eq(table.id, id)).returning();
    return updated;
  }

  const file = await loadFile();
  const list = file[collectionKey] as Record<string, unknown>[];
  const idx = list.findIndex((item) => item.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...body, updatedAt: ts() };
  await saveFile(file);
  return list[idx];
}
