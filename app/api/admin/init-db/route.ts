import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured, sql } from '@/lib/db';
import { requireAdmin } from "@/lib/admin-auth";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    if (!isDatabaseConfigured || !db || !sql) {
      return NextResponse.json({ 
        success: false, 
        error: 'Database not configured' 
      }, { status: 500 });
    }

    // Create tables using raw SQL
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_number VARCHAR(255) UNIQUE NOT NULL,
        guest_name VARCHAR(255),
        guest_email VARCHAR(255),
        guest_phone VARCHAR(255),
        shipping_address JSONB NOT NULL,
        subtotal INTEGER NOT NULL DEFAULT 0,
        shipping_cost INTEGER NOT NULL DEFAULT 0,
        discount_amount INTEGER NOT NULL DEFAULT 0,
        total INTEGER NOT NULL,
        payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
        order_status VARCHAR(50) NOT NULL DEFAULT 'pending',
        payment_method VARCHAR(100),
        razorpay_order_id VARCHAR(255),
        razorpay_payment_id VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    // Columns the app writes that older versions of this route left out.
    await sql`
      ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS user_id INTEGER,
        ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(100),
        ADD COLUMN IF NOT EXISTS courier_name VARCHAR(100),
        ADD COLUMN IF NOT EXISTS customer_note TEXT,
        ADD COLUMN IF NOT EXISTS admin_note TEXT;
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER,
        variant_id INTEGER,
        product_name VARCHAR(255) NOT NULL,
        product_slug VARCHAR(255) NOT NULL,
        variant_details JSONB,
        quantity INTEGER NOT NULL,
        price INTEGER NOT NULL,
        total INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_orders_guest_email ON orders(guest_email);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id ON orders(razorpay_order_id);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
    `;

    return NextResponse.json({ 
      success: true, 
      message: 'Database tables created successfully' 
    });
  } catch (error) {
    console.error('[Init DB] Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to initialize database' 
    }, { status: 500 });
  }
}
