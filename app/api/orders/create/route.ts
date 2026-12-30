import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { getProductBySlug } from '@/lib/persistence/products';
import { MAX_QUANTITY, orderTotals, unitPrice } from '@/lib/pricing';
import { alertOwner } from '@/lib/alerts';
import { findCoupon } from '@/lib/coupons';
import { todayInIndia } from '@/lib/festivals';
import { addCounts } from '@/lib/persistence/counters';
import { isSource, noteOrderSource } from '@/lib/persistence/order-sources';
import { getCoupons, getRules } from '@/lib/persistence/settings';
import { askOrderPayment, razorpayClient, razorpayKeys, type OrderPayment } from '@/lib/razorpay';
import { isTooMany } from "@/lib/rate-limit";
import { safeError } from "@/lib/safe-error";

// The browser says what is being bought, never what it costs. Prices, discount,
// shipping and total are all worked out here.

const MAX_LINES = 50;
/** Less than the browser waits, so an order is never placed after it has given up. */
const TIME_LIMIT_MS = 15_000;

class OrderError extends Error {
  constructor(message: string, readonly status = 400, readonly code?: string) {
    super(message);
  }
}

function text(value: unknown, label: string, max: number) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) throw new OrderError(`${label} is required`);
  if (s.length > max) throw new OrderError(`${label} is too long`);
  return s;
}

function optionalText(value: unknown, label: string, max: number) {
  return value === undefined || value === null || value === '' ? undefined : text(value, label, max);
}

function toPaise(rupees: number) {
  return Math.round(rupees * 100);
}

/** The browser makes a random key for each order. It is proof that the order is theirs. */
function orderKey(value: unknown) {
  if (typeof value !== 'string' || !/^[0-9a-f]{32}$/.test(value)) throw new OrderError('Invalid order');
  return value;
}

type Earlier = { key: string; orderId: number; orderNumber: string; status: OrderPayment | 'placed' };

/**
 * Cancels the unpaid online orders that a new order takes the place of, so that nobody
 * pays for both. Returns the first one that stands: it is paid, may still be paid, or
 * is already placed (cash on delivery) or being prepared.
 */
async function replaceOrders(keys: string[]): Promise<Earlier | null> {
  for (const key of new Set(keys)) {
    const earlier = await orderPersistence.getOrderByKey(key);
    if (!earlier) continue;
    const stands = (status: Earlier['status']) => ({ key, orderId: earlier.id, orderNumber: earlier.orderNumber, status });

    if (earlier.razorpayOrderId) {
      const razorpay = razorpayKeys();
      if (!razorpay) throw new Error('Razorpay is not configured on server');
      const status = await askOrderPayment(razorpayClient(razorpay), earlier, { fresh: true });
      if (status !== 'unpaid' && status !== 'closed') return stands(status);
    }
    if (earlier.paymentMethod === 'cod' && earlier.orderStatus !== 'cancelled') return stands('placed');

    const after = await orderPersistence.cancelUnpaidOrder(earlier.id);
    if (after?.paymentStatus === 'completed') return stands('paid'); // a moment ago
    if (after && after.orderStatus !== 'cancelled') return stands('placed');
  }
  return null;
}

async function priceLine(raw: unknown) {
  const line = (raw ?? {}) as Record<string, unknown>;
  const slug = text(line.productSlug, 'Product', 255);
  const quantity = line.quantity;
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    throw new OrderError(`Quantity must be between 1 and ${MAX_QUANTITY}`);
  }

  const product = (await getProductBySlug(slug))?.product;
  if (!product) throw new OrderError('An item in your cart is no longer available', 409, 'CART_CHANGED');

  // Variant ids change whenever a product is edited, so match on the SKU, then
  // on the pack size.
  const variants = product.variants ?? [];
  const bySize = variants.filter((v) => v.weight === line.weight && (v.weightUnit || 'g') === line.weightUnit);
  const variant = variants.find((v) => v.sku === line.sku) ?? (bySize.length === 1 ? bySize[0] : undefined);
  if (!variant || !variant.inStock) {
    throw new OrderError(`${product.name} in that size is out of stock`, 409, 'CART_CHANGED');
  }

  const monthly = line.subscriptionInterval === 'monthly';
  const price = unitPrice(variant.price / 100, monthly ? 'monthly' : null);
  return {
    lineTotal: price * quantity,
    item: {
      productName: monthly ? `${product.name} (Monthly Subscription)` : product.name,
      productSlug: product.slug,
      quantity,
      price: toPaise(price),
      total: toPaise(price) * quantity,
      variantDetails: {
        weight: variant.weight,
        weightUnit: variant.weightUnit || 'g',
        grade: variant.grade || undefined,
      },
    },
  };
}

export async function POST(request: NextRequest) {
  const started = Date.now();
  try {
    // Many phones share one address in India, so the limit is far above what a shop of this size sees.
    if (isTooMany('order', request.headers, 30)) throw new OrderError('Too many orders at once. Please wait a minute and try again.', 429);
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.items) || !body.shippingAddress) {
      throw new OrderError('Invalid order');
    }
    if (body.items.length < 1 || body.items.length > MAX_LINES) throw new OrderError('Your cart is empty or too large');

    const guestName = text(body.guestName, 'Name', 255);
    const guestEmail = text(body.guestEmail, 'Email', 255);
    if (!/^\S+@\S+\.\S+$/.test(guestEmail)) throw new OrderError('Please enter a valid email');
    const guestPhone = text(body.guestPhone, 'Phone number', 20);
    if (!/^\+91\d{10}$/.test(guestPhone)) throw new OrderError('Please enter a valid 10-digit phone number');
    const pincode = text(body.shippingAddress.pincode, 'PIN code', 6);
    if (!/^\d{6}$/.test(pincode)) throw new OrderError('Please enter a valid 6-digit PIN code');
    const shippingAddress = {
      line1: text(body.shippingAddress.line1, 'Address', 500),
      line2: optionalText(body.shippingAddress.line2, 'Landmark', 255),
      city: text(body.shippingAddress.city, 'City', 100),
      state: text(body.shippingAddress.state, 'State', 100),
      pincode,
      country: 'India',
    };

    const key = body.key === undefined ? undefined : orderKey(body.key);
    const replaces: string[] = Array.isArray(body.replaces) ? body.replaces.slice(0, 5).map(orderKey) : [];

    const paymentMethod = body.paymentMethod;
    if (paymentMethod !== 'razorpay' && paymentMethod !== 'cod') throw new OrderError('Please choose a payment method');

    const rules = await getRules();
    if (paymentMethod === 'cod' && !rules.cashOnDelivery) {
      throw new OrderError('We do not take cash on delivery at the moment. Please choose to pay online.', 409, 'CART_CHANGED');
    }
    const lines = await Promise.all((body.items as unknown[]).map(priceLine));
    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

    const couponCode = optionalText(body.couponCode, 'Coupon', 50);
    // The answers here say whether a code counts, so they share the limit of /api/coupons/check.
    if (couponCode && isTooMany('coupon', request.headers, 20)) throw new OrderError('Too many tries. Please wait a minute.', 429);
    const { coupon = null, error: couponError } = couponCode ? findCoupon(couponCode, subtotal, await getCoupons(), todayInIndia()) : {};
    if (couponError) throw new OrderError(`${couponError}. We took the coupon off. Please check the new total and place your order again.`, 400, 'COUPON');
    const giftWrap = body.giftWrap === true;
    const totals = orderTotals({ subtotal, coupon, giftWrap, cashOnDelivery: paymentMethod === 'cod' }, rules);

    // Never charge an amount the customer did not see.
    if (typeof body.expectedTotal !== 'number' || toPaise(body.expectedTotal) !== toPaise(totals.total)) {
      throw new OrderError(
        'Prices in your cart have changed. Please check the new total and place your order again.',
        409,
        'CART_CHANGED'
      );
    }

    if (paymentMethod === 'razorpay' && totals.total < 1) {
      throw new OrderError(`An order of ₹0 cannot be paid online. ${rules.cashOnDelivery ? 'Choose cash on delivery, or add something to the cart.' : 'Add something to the cart, or take the coupon off.'}`);
    }

    // Fees are listed as items so the shop sees them on the order and packs the gift.
    const items = lines.map((l) => l.item);
    const extra = (productName: string, productSlug: string, rupees: number) => ({
      productName,
      productSlug,
      quantity: 1,
      price: toPaise(rupees),
      total: toPaise(rupees),
    });
    const giftMessage = giftWrap ? optionalText(body.giftMessage, 'Gift message', 150) : undefined;
    const fees = [
      ...(giftWrap ? [extra(giftMessage ? `Gift wrap: "${giftMessage}"` : 'Gift wrap', 'gift-wrap', totals.giftFee)] : []),
      ...(totals.codFee ? [extra('Cash on delivery fee', 'cod-fee', totals.codFee)] : []),
    ];

    const earlier = await replaceOrders(replaces.filter((other) => other !== key));
    if (earlier) {
      return NextResponse.json({ success: false, error: `Order ${earlier.orderNumber} is already placed`, earlier }, { status: 409 });
    }

    if (Date.now() - started > TIME_LIMIT_MS) throw new OrderError('The shop is busy. Please try again.', 503);

    const { order, isNew } = await orderPersistence.createOrder({
      key,
      guestName,
      guestEmail,
      guestPhone,
      shippingAddress,
      subtotal: toPaise(subtotal + totals.giftFee + totals.codFee),
      shippingCost: toPaise(totals.shippingFee),
      discountAmount: toPaise(totals.discount),
      total: toPaise(totals.total),
      paymentMethod,
      items: [...items, ...fees].map((item, index) => ({ id: index + 1, ...item })),
    });

    if (!isNew) {
      const same =
        order.total === toPaise(totals.total) && order.guestEmail === guestEmail &&
        order.guestPhone === guestPhone && order.paymentMethod === paymentMethod;
      if (!same || order.orderStatus === 'cancelled') {
        throw new OrderError('This order can no longer be used. Please place it again.', 409, 'ORDER_CLOSED');
      }
    }

    // An online order is certain only when it is paid, see completePayment().
    if (isNew && paymentMethod === 'cod') alertOwner();
    // Both are only for the owner's figures, so an order never fails over them.
    if (isNew && isSource(body.cameFrom)) {
      await noteOrderSource(order.orderNumber, body.cameFrom).catch((error) => console.error('[Orders] could not note where an order came from:', safeError(error)));
    }
    if (isNew && coupon) {
      await addCounts(todayInIndia(), [{ kind: 'coupon', name: coupon.code, count: 1 }]).catch((error) => console.error('[Orders] could not count a coupon:', safeError(error)));
    }

    return NextResponse.json({ success: true, orderId: order.id, orderNumber: order.orderNumber, total: order.total });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ success: false, error: error.message, code: error.code }, { status: error.status });
    }
    console.error('[Orders] create error:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}
