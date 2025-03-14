import { useState } from 'react';
import { withRateLimit, ShopifyError } from '@/lib/utils/shopifyUtils';
import { z } from 'zod';

// Define validation schemas
const inventoryUpdateSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int()
});

const fulfillmentSchema = z.object({
  orderId: z.string().min(1),
  lineItems: z.array(z.object({
    id: z.string().min(1),
    quantity: z.number().int().positive()
  }))
});

interface ShopifyInventoryUpdate {
  variantId: string;
  quantity: number;
}

// Define response type
interface InventoryUpdateResponse {
  data?: any;
  errors?: Array<{ message: string }>;
}

interface FulfillmentItem {
  orderId: string;
  lineItems: {
    id: string;
    quantity: number;
  }[];
}

export const useShopifyOrders = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const updateInventory = async (updates: ShopifyInventoryUpdate[]): Promise<InventoryUpdateResponse> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Validate input data
      const validatedUpdates = updates.map(update => 
        inventoryUpdateSchema.parse(update)
      );

      return await withRateLimit(async () => {
        const response = await fetch('/api/shopify/inventory/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates: validatedUpdates }),
        });

        if (!response.ok) {
          // Handle rate limiting
          if (response.status === 429 && retryCount < 3) {
            setRetryCount(prev => prev + 1);
            await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
            return updateInventory(updates);
          }
          throw new ShopifyError(
            await response.text(),
            response.status
          );
        }

        setRetryCount(0);
        return await response.json();
      });
    } catch (err) {
      const errorMessage = err instanceof ShopifyError 
        ? err.message 
        : 'Failed to update inventory';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const fulfillOrder = async (fulfillment: FulfillmentItem) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/shopify/orders/fulfill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fulfillment),
      });

      if (!response.ok) {
        throw new Error('Failed to fulfill order');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fulfill order');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    updateInventory,
    fulfillOrder,
    // Add a method to clear errors
    clearError: () => setError(null)
  };
};
