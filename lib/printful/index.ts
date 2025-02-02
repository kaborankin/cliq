// lib/printful/index.ts
import { handleApiError, withRetry } from '../utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';

const API_KEY = process.env.NEXT_PUBLIC_PRINTFUL_API_KEY;
const API_URL = 'https://api.printful.com';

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

export const fetchPrintfulOrder = async (orderId: string): Promise<PrintfulOrder | null> => {
    try {
          const res = await withRetry(() => fetchWithRevalidate(`${API_URL}/orders/${orderId}`, {
              method: "GET",
              headers: {
                  Authorization: `Bearer ${API_KEY}`,
                  "Content-Type": "application/json",
              },
          }), `Failed to fetch Printful order with ID: ${orderId}`);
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
    console.log('Printful Webhook Payload:', JSON.stringify(payload, null, 2));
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