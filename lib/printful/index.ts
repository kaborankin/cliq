// lib/printful/index.ts
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
// Remove the unused import
// import { PrintfulApiError } from '@/types/Product';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_API_URL = 'https://api.printful.com';

export interface PrintfulOrder {
    id: number;
    external_id: string;
    order_id: string;
    status: string;
    created: string;
    items: PrintfulOrderItem[];
    shipping: PrintfulShippingInfo;
    total: number;
}
interface PrintfulOrderItem {
    id: number;
    quantity: number;
    price: number;
}
interface PrintfulShippingInfo {
    address1: string;
}
export interface PrintfulWebhookPayload {
    type: string;
    data: {
        order_id: string;
    }
}

// Define a type for order data
export interface PrintfulOrderData {
    external_id?: string;
    shipping?: string;
    recipient?: {
        name?: string;
        address1?: string;
        city?: string;
        state_code?: string;
        country_code?: string;
        zip?: string;
    };
    items: Array<{
        variant_id: number;
        quantity: number;
        retail_price?: string;
    }>;
    [key: string]: unknown; // Changed from 'any' to 'unknown' for better type safety
}

const getHeaders = () => ({
  Authorization: `Bearer ${PRINTFUL_API_KEY}`,
  "Content-Type": "application/json",
});

export const fetchPrintfulOrder = async (orderId: string): Promise<PrintfulOrder | null> => {
    try {
          const res = await withRetry(() => fetchWithRevalidate(`${PRINTFUL_API_URL}/orders/${orderId}`, {
              method: "GET",
              headers: getHeaders(),
          }), { maxRetries: 3, baseDelay: 300 });
           if (!res.ok) {
             const errorData = await res.json().catch(() => ({}));
            throw new Error(`Failed to fetch data: ${errorData.message || res.statusText}`);
        }

      const data = await res.json();
        if (!data.result) {
           throw new Error('Invalid Printful order response format');
         }
        return data.result;
    } catch (error) {
       handleApiError(error, `Error fetching Printful order: ${orderId}`);
         return null;
    }
};

export const handlePrintfulOrderWebhook = async (payload: PrintfulWebhookPayload): Promise<{ success: boolean; message: string }> => {
    console.log('Printful Webhook Payload:', JSON.stringify(payload, null, 2)); // Fixed: Added closing parenthesis and indentation parameter
    try {
        if (!payload.type || !payload.data) {
            throw new Error('Invalid printful webhook payload');
        }

        switch (payload.type) {
            case 'order_created': {
                const orderId = payload.data.order_id;
                const order = await fetchPrintfulOrder(orderId);
                if (order) {
                    console.log(`Printful order created with ID: ${orderId}`, order);
                    return {
                        success: true,
                        message: `Printful order created ${orderId}`
                    };
                } else {
                    return {
                        success: false,
                        message: `Could not fetch Printful order ${orderId}`
                    }
                }
            }
            case 'order_updated': {
                const orderId = payload.data.order_id;
                const order = await fetchPrintfulOrder(orderId);
                if (order) {
                    console.log(`Printful order updated with ID: ${orderId}`, order);
                    return {
                        success: true,
                        message: `Printful order updated ${orderId}`
                    };
                } else {
                    return {
                        success: false,
                        message: `Could not fetch Printful order ${orderId}`
                    }
                }
            }

            case 'order_canceled':
                console.log(`Printful order cancelled with ID: ${payload.data.order_id}`);
                return {
                    success: true,
                    message: `Printful order cancelled ${payload.data.order_id}`
                };
            case 'order_completed':
                console.log(`Printful order completed with ID: ${payload.data.order_id}`);
                return {
                    success: true,
                    message: `Printful order completed ${payload.data.order_id}`
                };

            default:
                console.warn(`Printful webhook received with type: ${payload.type}`);
                return {
                    success: false,
                    message: `Printful webhook received with unsupported type ${payload.type}`
                };
        }
    }
    catch (error) {
        handleApiError(error, `Printful Webhook process failed`);
        return {
            success: false,
            message: 'Printful Webhook process failed'
        };
    }
};

// ...rest of the existing functions...