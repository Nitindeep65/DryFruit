import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { isDatabaseConfigured, sql as connection } from "@/lib/db";
import { getCustomer } from "@/lib/customer-auth";
import { safeError } from "@/lib/safe-error";

// Only used after GET has checked that the database is configured.
const sql = connection as ReturnType<typeof neon<false, false>>;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const productSlug = searchParams.get("productSlug"); // accept slug
    const productId = searchParams.get("productId");     // or numeric id
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "4") || 4, 1), 20);

    if (!type) {
      return NextResponse.json(
        { error: "Missing required parameter: type" },
        { status: 400 }
      );
    }

    // Recommendations come from the database. Without it the sections stay hidden.
    if (!isDatabaseConfigured) return NextResponse.json({ recommendations: [] });

    // These reveal what someone viewed or bought, so they are only for that
    // person, identified by their verified sign-in.
    let userId: number | null = null;
    if (["personalized", "reorder", "favorites"].includes(type)) {
      const customer = await getCustomer(req);
      if (!customer) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
      userId = await findUserId(customer.email);
      if (!userId) return NextResponse.json({ recommendations: [] });
    }

    let recommendations: Record<string, unknown>[] = [];

    switch (type) {
      case "frequently_bought_together": {
        if (!productSlug && !productId) {
          return NextResponse.json(
            { error: "productSlug or productId required for frequently_bought_together" },
            { status: 400 }
          );
        }
        // Resolve slug → numeric id if needed
        let dbId: number | null = null;
        if (productSlug) {
          const rows = await sql`SELECT id FROM products WHERE slug = ${productSlug} LIMIT 1`;
          if (rows.length > 0) dbId = rows[0].id;
        } else if (productId) {
          const n = parseInt(productId);
          if (!isNaN(n)) dbId = n;
        }

        if (!dbId) {
          // product not in DB yet – return empty, component will hide
          return NextResponse.json({ recommendations: [] });
        }
        recommendations = await getFrequentlyBoughtTogether(dbId, limit);
        break;
      }

      case "personalized":
        recommendations = await getPersonalizedRecommendations(userId!, limit);
        break;

      case "trending":
        recommendations = await getTrendingProducts(limit);
        break;

      case "reorder":
        recommendations = await getReorderProducts(userId!, limit);
        break;

      case "favorites":
        recommendations = await getFavorites(userId!, limit);
        break;

      default:
        return NextResponse.json({ error: "Invalid recommendation type" }, { status: 400 });
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error fetching recommendations:", safeError(error));
    return NextResponse.json({ error: "Failed to fetch recommendations" }, { status: 500 });
  }
}

// ── helpers ──────────────────────────────────────────────────────────────────

async function findUserId(email: string | null): Promise<number | null> {
  if (!email) return null;
  const rows = await sql`SELECT id FROM users WHERE lower(email) = ${email} LIMIT 1`;
  return rows.length > 0 ? rows[0].id : null;
}

function firstVariantPerProduct(rows: Record<string, unknown>[]) {
  // The JOIN with product_variants may return multiple rows per product.
  // Keep only the cheapest / first variant per product.
  const seen = new Set<unknown>();
  return rows.filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
}

async function getFrequentlyBoughtTogether(productId: number, limit: number) {
  // Check explicit associations first
  const associations = await sql`
    SELECT
      p.*,
      pv.id AS variant_id,
      pv.sku,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      pa.score,
      pa.purchase_count
    FROM product_associations pa
    JOIN products p ON (
      CASE
        WHEN pa.product_id_a = ${productId} THEN p.id = pa.product_id_b
        ELSE p.id = pa.product_id_a
      END
    )
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE (pa.product_id_a = ${productId} OR pa.product_id_b = ${productId})
      AND pa.association_type = 'frequently_bought_together'
      AND p.in_stock = true
    ORDER BY pa.score DESC, pa.purchase_count DESC
    LIMIT ${limit * 3}
  `;

  if (associations.length > 0) return firstVariantPerProduct(associations).slice(0, limit);

  // Fallback 1 – pairsWith slugs stored in products table
  const productRows = await sql`SELECT pairs_with FROM products WHERE id = ${productId}`;
  if (productRows.length > 0 && productRows[0].pairs_with?.length > 0) {
    const slugs: string[] = productRows[0].pairs_with;
    const fallback = await sql`
      SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
      FROM products p
      JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
      WHERE p.slug = ANY(${slugs})
        AND p.in_stock = true
      LIMIT ${limit * 3}
    `;
    if (fallback.length > 0) return firstVariantPerProduct(fallback).slice(0, limit);
  }

  // Fallback 2 – same category, highest rated
  const catFallback = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
    FROM products p
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE p.category = (SELECT category FROM products WHERE id = ${productId})
      AND p.id != ${productId}
      AND p.in_stock = true
    ORDER BY p.rating DESC, p.review_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(catFallback).slice(0, limit);
}

async function getPersonalizedRecommendations(userId: number, limit: number) {
  // Pre-computed recs
  const stored = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           ur.score, ur.reason
    FROM user_recommendations ur
    JOIN products p ON ur.product_id = p.id
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE ur.user_id = ${userId}
      AND ur.recommendation_type = 'personalized'
      AND p.in_stock = true
    ORDER BY ur.score DESC
    LIMIT ${limit * 3}
  `;
  if (stored.length > 0) return firstVariantPerProduct(stored).slice(0, limit);

  // Fallback – most-viewed categories for this user in last 30 days
  const dynamic = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as view_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE ue.user_id = ${userId}
      AND ue.event_type IN ('view', 'add_to_cart')
      AND p.in_stock = true
      AND ue.created_at > NOW() - INTERVAL '30 days'
    GROUP BY p.id, pv.id
    ORDER BY view_count DESC, p.rating DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(dynamic).slice(0, limit);
}

async function getTrendingProducts(limit: number) {
  const trending = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as event_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE ue.event_type IN ('view', 'purchase')
      AND ue.created_at > NOW() - INTERVAL '7 days'
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    ORDER BY event_count DESC, p.rating DESC
    LIMIT ${limit * 3}
  `;
  if (trending.length > 0) return firstVariantPerProduct(trending).slice(0, limit);

  // Fallback – bestsellers
  const bestsellers = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
    FROM products p
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE p.is_bestseller = true AND p.in_stock = true
    ORDER BY p.rating DESC, p.review_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(bestsellers).slice(0, limit);
}

async function getReorderProducts(userId: number, limit: number) {
  const rows = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           MAX(o.created_at) as last_purchased,
           COUNT(oi.id) as purchase_count
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN products p ON oi.product_id = p.id
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE o.user_id = ${userId}
      AND o.order_status IN ('delivered', 'shipped')
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    ORDER BY last_purchased DESC, purchase_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(rows).slice(0, limit);
}

async function getFavorites(userId: number, limit: number) {
  const rows = await sql`
    SELECT p.*, pv.id AS variant_id, pv.sku, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as view_count,
           MAX(ue.created_at) as last_viewed
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    JOIN product_variants pv ON pv.product_id = p.id AND pv.in_stock = true
    WHERE ue.user_id = ${userId}
      AND ue.event_type = 'view'
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    HAVING COUNT(ue.id) >= 2
    ORDER BY view_count DESC, last_viewed DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(rows).slice(0, limit);
}

