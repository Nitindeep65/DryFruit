import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import * as orderPersistence from '@/lib/persistence/orders';

function normalizeEnv(value?: string) {
  if (!value) return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}

export async function POST() {
  try {
    const keyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
    const keySecret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);

    if (!keyId || !keySecret) {
      return NextResponse.json({ 
        success: false, 
        error: 'Razorpay credentials not configured' 
      }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Fetch all orders from Razorpay (last 100)
    const razorpayOrders = await razorpay.orders.all({ count: 100 });

    console.log('[Sync Razorpay] Found orders:', razorpayOrders.items.length);

    const syncedOrders = [];
    const skippedOrders = [];

    for (const rzpOrder of razorpayOrders.items) {
      try {
        // Check if order already exists in our database
        const existing = await orderPersistence.getOrderByRazorpayId(rzpOrder.id);
        
        if (existing.order) {
          skippedOrders.push(rzpOrder.id);
          continue;
        }

        // Extract customer info from notes or receipt
        const notes = rzpOrder.notes || {};
        
        // Create order in our database
        const { order } = await orderPersistence.createOrder({
          guestName: String(notes.customer_name || 'Razorpay Customer'),
          guestEmail: String(notes.customer_email || 'customer@razorpay.com'),
          guestPhone: String(notes.customer_phone || '+91 0000000000'),
          shippingAddress: {
            line1: String(notes.address || 'Address not provided'),
            city: String(notes.city || 'Unknown'),
            state: String(notes.state || 'Unknown'),
            pincode: String(notes.pincode || '000000'),
            country: 'India',
          },
          subtotal: Number(rzpOrder.amount),
          shippingCost: 0,
          total: Number(rzpOrder.amount),
          paymentMethod: 'razorpay',
          items: [{
            id: 1,
            productName: String(notes.product_name || 'Razorpay Order'),
            productSlug: 'razorpay-order',
            quantity: 1,
            price: Number(rzpOrder.amount),
            total: Number(rzpOrder.amount),
          }],
        });

        // Link Razorpay order ID
        await orderPersistence.setOrderRazorpayId(order.id, rzpOrder.id);

        // Mark as paid if payment was captured
        if (rzpOrder.status === 'paid') {
          await orderPersistence.markOrderPaid(order.id, {
            razorpayOrderId: rzpOrder.id,
          });
        }

        syncedOrders.push({
          razorpayOrderId: rzpOrder.id,
          ourOrderId: order.id,
          orderNumber: order.orderNumber,
        });
      } catch (error) {
        console.error('[Sync Razorpay] Error syncing order:', rzpOrder.id, error);
        skippedOrders.push(rzpOrder.id);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Synced ${syncedOrders.length} orders from Razorpay`,
      syncedOrders,
      skippedOrders,
      totalRazorpayOrders: razorpayOrders.items.length,
    });
  } catch (error) {
    console.error('[Sync Razorpay] Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to sync orders' 
    }, { status: 500 });
  }
}
