import { NextResponse } from 'next/server';

const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;

// Define interface for inventory updates
interface InventoryUpdate {
  variantId: string;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const { updates } = await req.json() as { updates: InventoryUpdate[] };

    const mutations = updates.map(({ variantId, quantity }: InventoryUpdate) => `
      inventoryAdjustQuantity(input: {
        inventoryLevelId: "${variantId}"
        availableDelta: ${quantity}
      }) {
        inventoryLevel {
          available
        }
      }
    `);

    const response = await fetch(`https://${SHOPIFY_STORE_DOMAIN}/admin/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN || '',
      },
      body: JSON.stringify({
        query: `mutation {
          ${mutations.join('\n')}
        }`,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to update Shopify inventory');
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating inventory:', error);
    // Ensure we return a proper Response object
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}
