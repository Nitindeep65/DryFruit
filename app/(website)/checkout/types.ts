import type { CartItem } from "@/lib/store";

export type Step = "shipping" | "payment" | "review";
export type PaymentMethod = "razorpay" | "cod";

export interface ShippingForm {
  firstName: string; lastName: string; email: string; phone: string;
  address: string; landmark: string; city: string; state: string; pincode: string;
  saveAddress: boolean;
}
export interface PaymentForm { method: PaymentMethod; }

/** What the receipt shows. Kept because the cart is emptied once the order is placed. */
export interface CompletedOrder {
  orderNumber: string;
  items: CartItem[];
  shipping: ShippingForm;
  payment: PaymentForm;
  subtotal: number;
  shippingFee: number;
  giftFee: number;
  codFee: number;
  discount: number;
  total: number;
  couponCode?: string;
}
