import type { Stripe } from 'stripe';

export interface StripeShippingDetails {
  name: string;
  address: {
    line1: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
}

export interface StripeSession {
  id: string;
  shipping_details: StripeShippingDetails;
  customer_details?: {
    email?: string;
    phone?: string;
  };
  line_items?: {
    data: Array<{
      price: {
        unit_amount: number;
        product: {
          metadata: {
            printfulVariantId: string;
          };
        };
      };
      quantity: number;
    }>;
  };
}

export interface WebhookResponse {
  success: boolean;
  message: string;
  orderId?: string;
  printfulOrder?: any; // Replace with proper Printful order type if available
  error?: string;
}
