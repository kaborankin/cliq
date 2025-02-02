"use server";

import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';

// --- Printful Order Logic ---
interface PrintfulOrderResponse {
  result: any;
}

export async function getPrintfulOrderStatus(orderId: string): Promise<any> {
  const API_KEY = process.env.NEXT_PUBLIC_PRINTFUL_API_KEY;
  const API_URL = 'https://api.printful.com';

  try {
    const response = await withRetry(() =>
        fetchWithRevalidate(`${API_URL}/orders/${orderId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json',
          },
        }),
        `Failed to fetch Printful order status for order ${orderId}`
    );

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const data = await response.json() as PrintfulOrderResponse;
    return data.result;
  } catch (error) {
    handleApiError(error, `Error in getPrintfulOrderStatus for order ${orderId}`);
    throw error;
  }
}

export async function createPrintfulOrder(orderData: any): Promise<any> {
    const API_KEY = process.env.NEXT_PUBLIC_PRINTFUL_API_KEY;
    const API_URL = 'https://api.printful.com';

    try {
        const response = await withRetry(() =>
                fetchWithRevalidate(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(orderData),
                }),
                'Failed to create Printful order'
            );

        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
        }

        const data = await response.json() as PrintfulOrderResponse;
        return data.result;
    } catch (error) {
        handleApiError(error, 'Error in createPrintfulOrder');
        throw error;
    }
}