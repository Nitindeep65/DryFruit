import { NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { findOrderPayment, razorpayClient, razorpayKeys, type OrderPayment } from '@/lib/razorpay';
import { requireAdmin } from "@/lib/admin-auth";
import { safeError } from "@/lib/safe-error";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const keys = razorpayKeys();
    if (!keys) {
      return NextResponse.json({ 
        success: false, 
        error: 'Razorpay credentials not configured' 
      }, { status: 500 });
    }

    const razorpay = razorpayClient(keys);

    // Fetch all orders from Razorpay (last 100)
    const razorpayOrders = await razorpay.orders.all({ count: 100 });

    console.log('[Sync Razorpay] Found orders:', razorpayOrders.items.length);

    const syncedOrders = [];
    const confirmedOrders: string[] = [];
    // Money arrived for a cancelled order, or the amount is wrong.
    const problemOrders: string[] = [];
    const skippedOrders = [];

    for (const rzpOrder of razorpayOrders.items) {
      try {
        // Check if order already exists in our database
        const existing = await orderPersistence.getOrderByRazorpayId(rzpOrder.id);
        
        if (existing.order) {
          const { id, orderNumber, paymentStatus, orderStatus, razorpayPaymentId } = existing.order;
          let status: OrderPayment | null = null;
          if (paymentStatus === 'pending' && rzpOrder.status !== 'created') {
            // The customer may have paid without their browser telling the shop.
            status = await findOrderPayment(razorpay, existing.order);
          } else if (paymentStatus === 'completed' && orderStatus === 'cancelled') {
            const payment = razorpayPaymentId ? await razorpay.payments.fetch(razorpayPaymentId) : null;
            if (payment?.status === 'refunded') await orderPersistence.markOrderRefunded(id);
            else status = 'problem';
          }
          if (status === 'paid') confirmedOrders.push(orderNumber);
          else if (status === 'problem') problemOrders.push(orderNumber);
          else skippedOrders.push(rzpOrder.id);
          continue;
        }

        // Nobody paid, for example after clicking Pay twice at once.
        if (rzpOrder.status !== 'paid') {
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
        await orderPersistence.linkRazorpayOrder(order.id, rzpOrder.id);

        await orderPersistence.markOrderPaid(order.id, { razorpayOrderId: rzpOrder.id });

        syncedOrders.push({
          razorpayOrderId: rzpOrder.id,
          ourOrderId: order.id,
          orderNumber: order.orderNumber,
        });
      } catch (error) {
        console.error('[Sync Razorpay] Error syncing order:', rzpOrder.id, safeError(error));
        skippedOrders.push(rzpOrder.id);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: [
        `${confirmedOrders.length + syncedOrders.length} payments found that the shop did not know about.`,
        problemOrders.length && `Please check in Razorpay whether these need a refund: ${problemOrders.join(', ')}.`,
      ].filter(Boolean).join(' '),
      syncedOrders,
      confirmedOrders,
      problemOrders,
      skippedOrders,
      totalRazorpayOrders: razorpayOrders.items.length,
    });
  } catch (error) {
    console.error('[Sync Razorpay] Error:', safeError(error));
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to sync orders' 
    }, { status: 500 });
  }
}
