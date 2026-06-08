import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

const VALID_EVENT_TYPES = ["view", "add_to_cart", "purchase", "wishlist", "remove_from_cart"];

// Resolve a product identifier (slug string or numeric id) to a DB integer id.
// Returns null if the product doesn't exist in the database.
async function resolveProductId(value: string | number): Promise<number | null> {
  if (typeof value === "number" && !isNaN(value)) {
    return value;
  }
  const str = String(value);
  const n = parseInt(str);
  if (!isNaN(n)) return n;

  // It's a slug – look it up
  const rows = await sql`SELECT id FROM products WHERE slug = ${str} LIMIT 1`;
  return rows.length > 0 ? rows[0].id : null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, sessionId, eventType, productId, productSlug, variantId, quantity, metadata } = body;

    // Validate required fields
    if (!eventType) {
      return NextResponse.json({ error: "Missing required field: eventType" }, { status: 400 });
    }
    if (!productId && !productSlug) {
      return NextResponse.json({ error: "Missing required field: productId or productSlug" }, { status: 400 });
    }
    if (!VALID_EVENT_TYPES.includes(eventType)) {
      return NextResponse.json(
        { error: `Invalid eventType. Must be one of: ${VALID_EVENT_TYPES.join(", ")}` },
        { status: 400 }
      );
    }
    if (!userId && !sessionId) {
      return NextResponse.json({ error: "Must provide either userId or sessionId" }, { status: 400 });
    }

    // Resolve to DB integer id
    const dbProductId = await resolveProductId(productSlug || productId);
    if (!dbProductId) {
      // Product not in DB yet (could be static-only product) – silently skip
      return NextResponse.json({ success: true, skipped: true });
    }

    await sql`
      INSERT INTO user_events (user_id, session_id, event_type, product_id, variant_id, quantity, metadata)
      VALUES (
        ${userId || null},
        ${sessionId || null},
        ${eventType},
        ${dbProductId},
        ${variantId || null},
        ${quantity || 1},
        ${metadata ? JSON.stringify(metadata) : null}
      )
    `;

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error tracking event:", error);
    return NextResponse.json({ error: "Failed to track event" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const sessionId = searchParams.get("sessionId");
    const eventType = searchParams.get("eventType");
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200);

    if (!userId && !sessionId) {
      return NextResponse.json({ error: "Must provide either userId or sessionId" }, { status: 400 });
    }

    const events = eventType
      ? await sql`
          SELECT ue.*, p.name as product_name, p.slug as product_slug, p.images as product_images
          FROM user_events ue
          LEFT JOIN products p ON ue.product_id = p.id
          WHERE (ue.user_id = ${userId || null} OR ue.session_id = ${sessionId || null})
            AND ue.event_type = ${eventType}
          ORDER BY ue.created_at DESC
          LIMIT ${limit}
        `
      : await sql`
          SELECT ue.*, p.name as product_name, p.slug as product_slug, p.images as product_images
          FROM user_events ue
          LEFT JOIN products p ON ue.product_id = p.id
          WHERE ue.user_id = ${userId || null} OR ue.session_id = ${sessionId || null}
          ORDER BY ue.created_at DESC
          LIMIT ${limit}
        `;

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}
