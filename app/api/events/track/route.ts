import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, sessionId, eventType, productId, variantId, quantity, metadata } = body;

    // Validate required fields
    if (!eventType || !productId) {
      return NextResponse.json(
        { error: "Missing required fields: eventType, productId" },
        { status: 400 }
      );
    }

    // Validate event type
    const validEventTypes = ["view", "add_to_cart", "purchase", "wishlist", "remove_from_cart"];
    if (!validEventTypes.includes(eventType)) {
      return NextResponse.json(
        { error: `Invalid event type. Must be one of: ${validEventTypes.join(", ")}` },
        { status: 400 }
      );
    }

    // Must have either userId or sessionId
    if (!userId && !sessionId) {
      return NextResponse.json(
        { error: "Must provide either userId or sessionId" },
        { status: 400 }
      );
    }

    // Insert event
    await sql`
      INSERT INTO user_events (
        user_id, 
        session_id, 
        event_type, 
        product_id, 
        variant_id, 
        quantity, 
        metadata
      )
      VALUES (
        ${userId || null},
        ${sessionId || null},
        ${eventType},
        ${productId},
        ${variantId || null},
        ${quantity || 1},
        ${metadata ? JSON.stringify(metadata) : null}
      )
    `;

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error tracking event:", error);
    return NextResponse.json(
      { error: "Failed to track event" },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve user events
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const sessionId = searchParams.get("sessionId");
    const eventType = searchParams.get("eventType");
    const limit = parseInt(searchParams.get("limit") || "50");

    if (!userId && !sessionId) {
      return NextResponse.json(
        { error: "Must provide either userId or sessionId" },
        { status: 400 }
      );
    }

    let query;
    if (eventType) {
      query = sql`
        SELECT 
          ue.*,
          p.name as product_name,
          p.slug as product_slug,
          p.images as product_images
        FROM user_events ue
        LEFT JOIN products p ON ue.product_id = p.id
        WHERE (ue.user_id = ${userId || null} OR ue.session_id = ${sessionId || null})
          AND ue.event_type = ${eventType}
        ORDER BY ue.created_at DESC
        LIMIT ${limit}
      `;
    } else {
      query = sql`
        SELECT 
          ue.*,
          p.name as product_name,
          p.slug as product_slug,
          p.images as product_images
        FROM user_events ue
        LEFT JOIN products p ON ue.product_id = p.id
        WHERE ue.user_id = ${userId || null} OR ue.session_id = ${sessionId || null}
        ORDER BY ue.created_at DESC
        LIMIT ${limit}
      `;
    }

    const events = await query;

    return NextResponse.json({ events }, { status: 200 });
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}
