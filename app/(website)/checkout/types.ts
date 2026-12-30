import type { SavedAddress } from "@/lib/saved-address";
import type { CartItem } from "@/lib/store";

export type PaymentMethod = "razorpay" | "cod";

export interface ShippingForm extends SavedAddress {
  /** Keep the address in this browser for the next order. */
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
