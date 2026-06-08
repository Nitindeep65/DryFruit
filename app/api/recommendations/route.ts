import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const productSlug = searchParams.get("productSlug"); // accept slug
    const productId = searchParams.get("productId");     // or numeric id
    const userId = searchParams.get("userId");
    const limit = parseInt(searchParams.get("limit") || "4");

    if (!type) {
      return NextResponse.json(
        { error: "Missing required parameter: type" },
        { status: 400 }
      );
    }

    let recommendations: any[] = [];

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
        if (!userId) {
          return NextResponse.json(
            { error: "userId required for personalized recommendations" },
            { status: 400 }
          );
        }
        recommendations = await getPersonalizedRecommendations(userId, limit);
        break;

      case "trending":
        recommendations = await getTrendingProducts(limit);
        break;

      case "reorder":
        if (!userId) {
          return NextResponse.json(
            { error: "userId required for reorder recommendations" },
            { status: 400 }
          );
        }
        recommendations = await getReorderProducts(userId, limit);
        break;

      case "favorites":
        if (!userId) {
          return NextResponse.json(
            { error: "userId required for favorites" },
            { status: 400 }
          );
        }
        recommendations = await getFavorites(userId, limit);
        break;

      default:
        return NextResponse.json({ error: "Invalid recommendation type" }, { status: 400 });
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json({ error: "Failed to fetch recommendations" }, { status: 500 });
  }
}

// ── helpers ──────────────────────────────────────────────────────────────────

function firstVariantPerProduct(rows: any[]) {
  // The JOIN with product_variants may return multiple rows per product.
  // Keep only the cheapest / first variant per product.
  const seen = new Set<number>();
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
    LEFT JOIN product_variants pv ON pv.product_id = p.id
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
      SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
      FROM products p
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.slug = ANY(${slugs})
        AND p.in_stock = true
      LIMIT ${limit * 3}
    `;
    if (fallback.length > 0) return firstVariantPerProduct(fallback).slice(0, limit);
  }

  // Fallback 2 – same category, highest rated
  const catFallback = await sql`
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
    FROM products p
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE p.category = (SELECT category FROM products WHERE id = ${productId})
      AND p.id != ${productId}
      AND p.in_stock = true
    ORDER BY p.rating DESC, p.review_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(catFallback).slice(0, limit);
}

async function getPersonalizedRecommendations(userId: string, limit: number) {
  // Pre-computed recs
  const stored = await sql`
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           ur.score, ur.reason
    FROM user_recommendations ur
    JOIN products p ON ur.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE ur.user_id = ${userId}
      AND ur.recommendation_type = 'personalized'
      AND p.in_stock = true
    ORDER BY ur.score DESC
    LIMIT ${limit * 3}
  `;
  if (stored.length > 0) return firstVariantPerProduct(stored).slice(0, limit);

  // Fallback – most-viewed categories for this user in last 30 days
  const dynamic = await sql`
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as view_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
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
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as event_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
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
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade
    FROM products p
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE p.is_bestseller = true AND p.in_stock = true
    ORDER BY p.rating DESC, p.review_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(bestsellers).slice(0, limit);
}

async function getReorderProducts(userId: string, limit: number) {
  const rows = await sql`
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           MAX(o.created_at) as last_purchased,
           COUNT(oi.id) as purchase_count
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN products p ON oi.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE o.user_id = ${userId}
      AND o.order_status IN ('delivered', 'shipped')
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    ORDER BY last_purchased DESC, purchase_count DESC
    LIMIT ${limit * 3}
  `;
  return firstVariantPerProduct(rows).slice(0, limit);
}

async function getFavorites(userId: string, limit: number) {
  const rows = await sql`
    SELECT p.*, pv.price, pv.compare_at_price, pv.weight, pv.weight_unit, pv.grade,
           COUNT(ue.id) as view_count,
           MAX(ue.created_at) as last_viewed
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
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


    if (!type) {
      return NextResponse.json(
        { error: "Missing required parameter: type" },
        { status: 400 }
      );
    }

    let recommendations = [];

    switch (type) {
      case "frequently_bought_together":
        if (!productId) {
          return NextResponse.json(
            { error: "productId is required for frequently_bought_together" },
            { status: 400 }
          );
        }
        recommendations = await getFrequentlyBoughtTogether(parseInt(productId), limit);
        break;

      case "personalized":
        if (!userId) {
          return NextResponse.json(
            { error: "userId is required for personalized recommendations" },
            { status: 400 }
          );
        }
        recommendations = await getPersonalizedRecommendations(parseInt(userId), limit);
        break;

      case "trending":
        recommendations = await getTrendingProducts(limit);
        break;

      case "reorder":
        if (!userId) {
          return NextResponse.json(
            { error: "userId is required for reorder recommendations" },
            { status: 400 }
          );
        }
        recommendations = await getReorderProducts(parseInt(userId), limit);
        break;

      case "favorites":
        if (!userId) {
          return NextResponse.json(
            { error: "userId is required for favorites" },
            { status: 400 }
          );
        }
        recommendations = await getFavorites(parseInt(userId), limit);
        break;

      default:
        return NextResponse.json(
          { error: "Invalid recommendation type" },
          { status: 400 }
        );
    }

    return NextResponse.json({ recommendations }, { status: 200 });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}

// Get products frequently bought together
async function getFrequentlyBoughtTogether(productId: number, limit: number) {
  // First check if we have association data
  const associations = await sql`
    SELECT 
      p.*,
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
        WHEN pa.product_id_b = ${productId} THEN p.id = pa.product_id_a
      END
    )
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE (pa.product_id_a = ${productId} OR pa.product_id_b = ${productId})
      AND pa.association_type = 'frequently_bought_together'
      AND p.in_stock = true
    ORDER BY pa.score DESC, pa.purchase_count DESC
    LIMIT ${limit}
  `;

  // If no associations, fall back to rule-based recommendations using pairsWith
  if (associations.length === 0) {
    const product = await sql`
      SELECT pairs_with FROM products WHERE id = ${productId}
    `;

    if (product.length > 0 && product[0].pairs_with) {
      const pairsSlugs = product[0].pairs_with as string[];
      
      const fallbackRecs = await sql`
        SELECT 
          p.*,
          pv.price,
          pv.compare_at_price,
          pv.weight,
          pv.weight_unit,
          pv.grade
        FROM products p
        LEFT JOIN product_variants pv ON pv.product_id = p.id
        WHERE p.slug = ANY(${pairsSlugs})
          AND p.in_stock = true
        LIMIT ${limit}
      `;
      
      return fallbackRecs;
    }

    // Final fallback: same category products
    const categoryFallback = await sql`
      SELECT 
        p.*,
        pv.price,
        pv.compare_at_price,
        pv.weight,
        pv.weight_unit,
        pv.grade
      FROM products p
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.category = (SELECT category FROM products WHERE id = ${productId})
        AND p.id != ${productId}
        AND p.in_stock = true
      ORDER BY p.rating DESC, p.review_count DESC
      LIMIT ${limit}
    `;
    
    return categoryFallback;
  }

  return associations;
}

// Get personalized recommendations based on browsing history
async function getPersonalizedRecommendations(userId: number, limit: number) {
  // Check if we have pre-computed recommendations
  const stored = await sql`
    SELECT 
      p.*,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      ur.score,
      ur.reason
    FROM user_recommendations ur
    JOIN products p ON ur.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE ur.user_id = ${userId}
      AND ur.recommendation_type = 'personalized'
      AND p.in_stock = true
    ORDER BY ur.score DESC
    LIMIT ${limit}
  `;

  if (stored.length > 0) {
    return stored;
  }

  // Fallback: Get products from categories user has viewed most
  const recommendations = await sql`
    SELECT 
      p.*,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      COUNT(ue.id) as view_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE ue.user_id = ${userId}
      AND ue.event_type IN ('view', 'add_to_cart')
      AND p.in_stock = true
      AND ue.created_at > NOW() - INTERVAL '30 days'
    GROUP BY p.id, pv.id
    ORDER BY view_count DESC, p.rating DESC
    LIMIT ${limit}
  `;

  return recommendations;
}

// Get trending products (most viewed/purchased recently)
async function getTrendingProducts(limit: number) {
  const trending = await sql`
    SELECT 
      p.*,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      COUNT(ue.id) as event_count
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE ue.event_type IN ('view', 'purchase')
      AND ue.created_at > NOW() - INTERVAL '7 days'
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    ORDER BY event_count DESC, p.rating DESC
    LIMIT ${limit}
  `;

  // Fallback to bestsellers if no trending data
  if (trending.length === 0) {
    return await sql`
      SELECT 
        p.*,
        pv.price,
        pv.compare_at_price,
        pv.weight,
        pv.weight_unit,
        pv.grade
      FROM products p
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.is_bestseller = true
        AND p.in_stock = true
      ORDER BY p.rating DESC, p.review_count DESC
      LIMIT ${limit}
    `;
  }

  return trending;
}

// Get products user has purchased before (for quick reorder)
async function getReorderProducts(userId: number, limit: number) {
  const reorderItems = await sql`
    SELECT 
      p.*,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      MAX(oi.created_at) as last_purchased,
      COUNT(oi.id) as purchase_count
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN products p ON oi.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE o.user_id = ${userId}
      AND o.order_status IN ('delivered', 'shipped')
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    ORDER BY last_purchased DESC, purchase_count DESC
    LIMIT ${limit}
  `;

  return reorderItems;
}

// Get user's favorite products (most viewed)
async function getFavorites(userId: number, limit: number) {
  const favorites = await sql`
    SELECT 
      p.*,
      pv.price,
      pv.compare_at_price,
      pv.weight,
      pv.weight_unit,
      pv.grade,
      COUNT(ue.id) as view_count,
      MAX(ue.created_at) as last_viewed
    FROM user_events ue
    JOIN products p ON ue.product_id = p.id
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE ue.user_id = ${userId}
      AND ue.event_type = 'view'
      AND p.in_stock = true
    GROUP BY p.id, pv.id
    HAVING COUNT(ue.id) >= 2
    ORDER BY view_count DESC, last_viewed DESC
    LIMIT ${limit}
  `;

  return favorites;
}
