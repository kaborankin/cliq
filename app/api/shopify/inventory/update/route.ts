import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { locations, inventory_item_id } = await req.json();
  const accessToken = process.env.SHOPIFY_ADMIN_API_ACCESS_TOKEN;
  const shopDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;

  if (!accessToken || !shopDomain) {
    console.error('Shopify access token or domain not configured.');
    return NextResponse.json({ error: 'Shopify configuration missing' }, { status: 500 });
  }

  const graphqlEndpoint = `https://${shopDomain}/admin/api/2024-04/graphql.json`;

  const graphqlQuery = `
    mutation inventoryBulkAdjustQuantityAtLocation($inventoryAdjustments: [InventoryAdjustQuantityAtLocationInput!]!) {
      inventoryBulkAdjustQuantityAtLocation(inventoryAdjustments: $inventoryAdjustments) {
        inventoryLevels {
          available
          item {
            id
          }
          location {
            name
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const variables = {
    inventoryAdjustments: locations.map((location: { location_id: string; quantity: number }) => ({
      locationId: location.location_id,
      inventoryItemId: inventory_item_id,
      availableDelta: location.quantity,
    })),
  };

  try {
    const response = await fetch(graphqlEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken,
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to update Shopify inventory:', response.status, response.statusText, errorText);
      return NextResponse.json({ error: `Failed to update Shopify inventory: ${response.status} ${response.statusText} - ${errorText}` }, { status: 500 });
    }

    const data = await response.json();

    if (data.errors) {
      console.error('GraphQL Errors:', data.errors);
      return NextResponse.json({ error: `GraphQL Errors: ${JSON.stringify(data.errors)}` }, { status: 400 });
    }

    return NextResponse.json({ message: 'Inventory updated successfully', data });
  } catch (error: unknown) {
    console.error('Error updating Shopify inventory:', error);
    let errorMessage = "An unknown error occurred";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return NextResponse.json({ error: `Error updating Shopify inventory: ${errorMessage}` }, { status: 500 });
  }
}