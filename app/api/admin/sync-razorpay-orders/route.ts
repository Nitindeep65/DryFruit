import { NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { findOrderPayment, noteRefund, razorpayClient, razorpayKeys, type OrderPayment } from '@/lib/razorpay';
import { requireAdmin } from "@/lib/admin-auth";
import { safeError } from "@/lib/safe-error";

const known = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, 255) || null : null);

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const keys = razorpayKeys();
    if (!keys) {
      return NextResponse.json({ success: false, error: 'Online payment is not connected yet, so there is nothing to check. Settings shows what is missing.' }, { status: 503 });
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
    let failed = 0;

    for (const rzpOrder of razorpayOrders.items) {
      try {
        // Check if order already exists in our database
        const existing = await orderPersistence.getOrderByRazorpayId(rzpOrder.id);
        
        if (existing.order) {
          const { orderNumber, paymentStatus, orderStatus } = existing.order;
          let status: OrderPayment | null = null;
          if (paymentStatus === 'pending' && rzpOrder.status !== 'created') {
            // The customer may have paid without their browser telling the shop.
            status = await findOrderPayment(razorpay, existing.order);
          } else if (paymentStatus === 'completed' && orderStatus === 'cancelled') {
            if (!(await noteRefund(razorpay, existing.order))) status = 'problem';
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

        // Somebody paid by a link or at another place. Only what Razorpay knows is written down. What is
        // unknown stays empty, so that no made-up person stands among the customers.
        const notes = (rzpOrder.notes ?? {}) as Record<string, unknown>;
        const payment = (await razorpay.orders.fetchPayments(rzpOrder.id)).items.find(({ status }) => status === 'captured');
        // Razorpay calls an order paid also after the money went back.
        if (!payment || payment.currency !== 'INR' || Number(payment.amount) !== Number(rzpOrder.amount) || payment.amount_refunded) {
          skippedOrders.push(rzpOrder.id);
          continue;
        }
        const email = known(notes.customer_email) ?? known(payment.email);
        const { order } = await orderPersistence.createOrder({
          key: `razorpay:${rzpOrder.id}`, // two looks at the same moment make one order
          guestName: known(notes.customer_name),
          guestEmail: email && !email.endsWith('@razorpay.com') ? email : null, // Razorpay's own word for "no email"
          guestPhone: (known(notes.customer_phone) ?? known(payment.contact))?.slice(0, 20),
          shippingAddress: {
            line1: known(notes.address) ?? '', city: known(notes.city) ?? '', state: known(notes.state) ?? '', pincode: known(notes.pincode) ?? '', country: 'India',
          },
          subtotal: Number(rzpOrder.amount),
          shippingCost: 0,
          total: Number(rzpOrder.amount),
          paymentMethod: 'razorpay',
          items: [{
            id: 1,
            productName: known(notes.product_name) ?? 'Paid at Razorpay, products not known',
            productSlug: 'razorpay-order',
            quantity: 1,
            price: Number(rzpOrder.amount),
            total: Number(rzpOrder.amount),
          }],
        });

        await orderPersistence.linkRazorpayOrder(order.id, rzpOrder.id);
        await orderPersistence.markOrderPaid(order.id, { razorpayOrderId: rzpOrder.id, razorpayPaymentId: payment.id });

        syncedOrders.push({
          razorpayOrderId: rzpOrder.id,
          ourOrderId: order.id,
          orderNumber: order.orderNumber,
        });
      } catch (error) {
        console.error('[Sync Razorpay] Error syncing order:', rzpOrder.id, safeError(error));
        skippedOrders.push(rzpOrder.id);
        failed += 1;
      }
    }

    const found = confirmedOrders.length + syncedOrders.length;
    return NextResponse.json({ 
      success: true, 
      message: [
        found === 0 ? !failed && 'Everything that was paid is known already.' : found === 1 ? 'One payment found that the shop did not know about.' : `${found} payments found that the shop did not know about.`,
        failed > 0 && `${failed} could not be looked at. Please try again in a minute.`,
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
    return NextResponse.json({ success: false, error: 'Razorpay did not answer. Your orders are as before. Please try again in a minute.' }, { status: 502 });
  }
}
