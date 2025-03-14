import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/utils/apiUtils';

const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;

export async function POST(req: Request) {
  try {
    const { orderId, lineItems } = await req.json();

    const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/admin/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN || '',
      },
      body: JSON.stringify({
        query: `
          mutation fulfillOrder($input: OrderFulfillmentInput!) {
            orderFulfill(input: $input) {
              fulfillment {
                id
                status
              }
              userErrors {
                field
                message
              }
            }
          }
        `,
        variables: {
          input: {
            orderId,
            lineItems,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to fulfill Shopify order');
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, 'Error fulfilling order');
  }
}
