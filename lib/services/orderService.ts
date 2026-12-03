"use server"

import { SHOPIFY_API_VERSION } from '@/lib/utils/shopify';
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { getPrintfulOrderStatus } from '@/actions/getOrders';
import { PrintfulOrder } from '@/types/OrderTypes';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_API_URL = 'https://api.printful.com';

const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const SHOPIFY_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;

type OrderProvider = 'printful' | 'shopify';

// Removed unused ShippingAddress interface

interface OrderItem {
  quantity: number;
  variant_id: number;
  product_id: number;
}

interface OrderData {
  items: OrderItem[];
  address_to: {
    first_name: string;
    last_name: string;
    email: string;
    country: string;
    address1: string;
    city: string;
    zip: string;
  };
  external_id: string;
  shipping: {
    name: string | undefined;
    address: {
      line1: string | null;
      city: string | null;
      country: string | null;
      postal_code: string | null;
    };
  };
  orderTotal?: number;
  currency?: string;
}

// Define interfaces for API responses
interface PrintfulApiResponse {
  result: {
    id: string;
    [key: string]: unknown;
  };
}

interface ShopifyOrderError {
  field?: string;
  message: string;
}

interface ShopifyOrderResponse {
  data: {
    orderCreate: {
      order: {
        id: string;
        name: string;
        totalPrice: string;
      };
      userErrors: ShopifyOrderError[];
    };
  };
}

export async function getOrderStatus(orderId: string, provider: OrderProvider): Promise<PrintfulOrder | undefined> {
    try {
        if (provider === 'printful') {
            return await getPrintfulOrderStatus(orderId) as PrintfulOrder;
        }
        return undefined;
    } catch (error) {
       handleApiError(error, `Error getting order status from ${provider}`);
       throw error;
    }
}

export async function createOrder(orderData: OrderData, provider: OrderProvider): Promise<unknown> {
  try {
    // Store order in database
    await dbConnect();
    await Order.create({
      orderId: orderData.external_id,
      email: orderData.address_to.email,
      provider,
      items: orderData.items,
      shippingAddress: orderData.shipping,
      status: 'processing',
      createdAt: new Date(),
    });

    // Send to appropriate provider
    if (provider === 'printful') {
      return await createPrintfulOrder(orderData);
    } else if (provider === 'shopify') {
      return await createShopifyOrder(orderData);
    } else {
      throw new Error(`Unsupported provider: ${provider}`);
    }
  } catch (error) {
    handleApiError(error, `Error creating order with ${provider}`);
    throw error;
  }
}

async function createPrintfulOrder(orderData: OrderData): Promise<unknown> {
  // Format data for Printful API
  const printfulData = {
    external_id: orderData.external_id,
    recipient: {
      name: `${orderData.address_to.first_name} ${orderData.address_to.last_name}`,
      email: orderData.address_to.email,
      address1: orderData.address_to.address1,
      city: orderData.address_to.city,
      country_code: orderData.address_to.country,
      zip: orderData.address_to.zip,
    },
    items: orderData.items,
  };

  try {
    const response = await withRetry(() =>
      fetchWithRevalidate(`${PRINTFUL_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(printfulData),
      }),
      { maxRetries: 3, baseDelay: 300 }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const data = await response.json() as PrintfulApiResponse;
    console.log('Printful order created:', data);

    // Update order status in database
    await dbConnect();
    await Order.findOneAndUpdate(
      { orderId: orderData.external_id },
      { 
        printfulId: data.result.id,
        status: 'confirmed',
        updatedAt: new Date()
      }
    );

    return data.result;
  } catch (error) {
    handleApiError(error, 'Error in createPrintfulOrder');
    throw error;
  }
}

async function createShopifyOrder(orderData: OrderData): Promise<unknown> {
  // Format line items for Shopify
  const lineItems = orderData.items.map(item => ({
    variantId: item.variant_id,
    quantity: item.quantity,
  }));

  // Construct GraphQL mutation for Shopify order creation
  const mutation = `
    mutation createOrder($input: OrderInput!) {
      orderCreate(input: $input) {
        order {
          id
          name
          totalPrice
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const variables = {
    input: {
      customerId: null, // Can be null for guest checkout
      email: orderData.address_to.email,
      lineItems,
      shippingAddress: {
        firstName: orderData.address_to.first_name,
        lastName: orderData.address_to.last_name,
        address1: orderData.shipping.address.line1,
        city: orderData.shipping.address.city,
        country: orderData.shipping.address.country,
        zip: orderData.shipping.address.postal_code,
      },
      note: `External Order ID: ${orderData.external_id}`,
    }
  };

  try {
    const response = await withRetry(() => 
      fetch(SHOPIFY_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN || '',
        },
        body: JSON.stringify({
          query: mutation,
          variables
        }),
      }),
      { maxRetries: 3, baseDelay: 300 }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const data = await response.json() as ShopifyOrderResponse;
    console.log('Shopify order created:', data);

    // Check for user errors
    if (data.data.orderCreate.userErrors.length > 0) {
      throw new Error(data.data.orderCreate.userErrors.map((error: ShopifyOrderError) => error.message).join(', '));
    }

    // Update order status in database
    await dbConnect();
    await Order.findOneAndUpdate(
      { orderId: orderData.external_id },
      { 
        shopifyId: data.data.orderCreate.order.id,
        status: 'confirmed',
        updatedAt: new Date()
      }
    );

    return data.data.orderCreate.order;
  } catch (error) {
    handleApiError(error, 'Error in createShopifyOrder');
    throw error;
  }
}
