import { packSize } from "@/lib/format";
import { isFee, type OrderState, type Stage } from "@/lib/order-stage";

/** One order as /api/admin/orders gives it. Amounts are in paise. */
export type Order = OrderState & {
  id: number;
  orderNumber: string;
  guestName: string | null;
  guestEmail: string | null;
  guestPhone: string | null;
  shippingAddress: { line1?: string; line2?: string; city?: string; state?: string; pincode?: string } | null;
  subtotal: number;
  shippingCost: number | null;
  discountAmount: number | null;
  total: number;
  razorpayPaymentId?: string | null;
  createdAt: string | null;
  items: OrderItem[];
};
export type OrderItem = {
  id: number;
  productName: string;
  productSlug: string;
  quantity: number;
  price: number;
  total: number;
  variantDetails?: { weight: number; weightUnit: string } | null;
};

export type OrderList = { orders: Order[]; hasMore: boolean; counts: Record<Stage, number> };

export const customerOf = (order: Order) => order.guestName || "Guest";
export const products = (order: Order) => order.items.filter(({ productSlug }) => !isFee(productSlug));
export const fees = (order: Order) => order.items.filter(({ productSlug }) => isFee(productSlug));
export const sizeOf = ({ variantDetails }: OrderItem) => (variantDetails?.weight ? packSize(variantDetails) : null);

export const addressLines = ({ shippingAddress: address }: Order) =>
  address ? [address.line1, address.line2, [address.city, address.state].filter(Boolean).join(", "), address.pincode].filter((line): line is string => Boolean(line)) : [];

export const placedOn = ({ createdAt }: Order, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) =>
  createdAt ? new Date(createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...options }) : "";

/** What the owner does next with an order, and the state it then has. */
export const nextStep: Partial<Record<Stage, { status: string; label: string; done: string }>> = {
  new: { status: "processing", label: "Start packing", done: "is being packed" },
  processing: { status: "shipped", label: "Mark as sent", done: "is on its way" },
  shipped: { status: "delivered", label: "Mark as delivered", done: "is delivered" },
};

/** For correcting a wrong press. */
export const statuses = [
  { value: "pending", label: "New" },
  { value: "processing", label: "Packing" },
  { value: "shipped", label: "Sent" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];
