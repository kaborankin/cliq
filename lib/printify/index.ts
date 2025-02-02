import { handleApiError, withRetry } from '../utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';


const PRINTIFY_API_URL = 'https://api.printify.com/v1';
const SHOP_ID = process.env.NEXT_PUBLIC_PRINTIFY_SHOP_ID;
const API_KEY = process.env.NEXT_PUBLIC_PRINTIFY_API_KEY;


export interface PrintifyOrder {
  id: number;
  shop_id: number;
  order_id: string;
  status: string;
  created_at: string;
  items: PrintifyOrderItem[];
  shipping_address: PrintifyShippingAddress;
  total: number;
  total_shipping: number;
}

interface PrintifyOrderItem {
  id: number;
  quantity: number;
  price: number;
}
interface PrintifyShippingAddress {
   address1: string
}

export interface PrintifyWebhookPayload {
    id: number;
    event: string;
}

export const fetchPrintifyOrder = async (orderId: string): Promise<PrintifyOrder | null> => {
    try {
          const res = await withRetry(() => fetchWithRevalidate(
              `${PRINTIFY_API_URL}/shops/${SHOP_ID}/orders/${orderId}.json`,
            {
              method: "GET",
              headers: {
               'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            }
            }), `Failed to fetch Printify order with ID: ${orderId}`);
           if (!res.ok) {
               const errorData = await res.json().catch(() => ({}));
            throw new Error(`Failed to fetch Printify order: ${errorData.message || res.statusText}`);
        }

        const data = await res.json();
          if (!data) {
           throw new Error('Invalid Printify order response format');
        }
        return data;
    } catch (error) {
       handleApiError(error, `Error fetching Printify order: ${orderId}`);
        return null;
    }
};

export const handlePrintifyOrderWebhook = async (payload: PrintifyWebhookPayload): Promise<{ success: boolean; message: string }> => {
    console.log('Printify Webhook Payload:', JSON.stringify(payload, null, 2));

    try {
        if (!payload || !payload.id || !payload.event) {
             throw new Error('Invalid printify webhook payload');
            }
        const orderId = String(payload.id)
        const order = await fetchPrintifyOrder(orderId);

        if(order) {
             switch(payload.event) {
                 case 'order_placed':
                     console.log(`Printify Order Created with ID: ${orderId}`);
                         return {
                              success: true,
                              message: `Printify order created ${orderId}`
                           };
                 case 'order_updated':
                     console.log(`Printify Order Updated with ID: ${orderId}`);
                      return {
                            success: true,
                            message: `Printify order updated ${orderId}`
                        };
                case 'order_canceled':
                         console.log(`Printify Order cancelled with ID: ${orderId}`);
                    return {
                         success: true,
                         message: `Printify order cancelled ${orderId}`
                    };
                case 'order_fulfilled':
                    console.log(`Printify Order Fulfilled with ID: ${orderId}`);
                        return {
                          success: true,
                            message: `Printify order fulfilled ${orderId}`
                        };
                default:
                     console.warn(`Printify webhook received with type: ${payload.event}`);
                     return {
                         success: false,
                           message: `Printify webhook received with unsupported type ${payload.event}`
                      }

             }

         } else {
           return {
               success: false,
                message: `Could not fetch Printify order ${orderId}`
            }
        }
    }
    catch (error) {
          handleApiError(error, 'Error handling printify webhook')
          return {
            success: false,
             message: `Printify webhook failed`
          }
    }

};