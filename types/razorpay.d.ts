// Minimal type declarations for the Razorpay Standard Checkout browser SDK
// loaded via <script src="https://checkout.razorpay.com/v1/checkout.js">

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id:   string;
  razorpay_signature:  string;
}

interface RazorpayFailureResponse {
  error: {
    code:        string;
    description: string;
    source:      string;
    step:        string;
    reason:      string;
    metadata: {
      order_id:   string;
      payment_id: string;
    };
  };
}

interface RazorpayOptions {
  key:         string;
  amount:      number;
  currency:    string;
  name:        string;
  description?: string;
  image?:       string;
  order_id:    string;
  handler:     (response: RazorpaySuccessResponse) => void;
  prefill?: {
    name?:    string;
    email?:   string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: { color?: string };
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
  };
}

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (response: RazorpayFailureResponse) => void): void;
}

declare interface Window {
  Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
}
