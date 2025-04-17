// Define the structure for shipping address expected by Shopify API
interface ShopifyAddress {
  first_name?: string;
  last_name?: string; // Optional, attempt to split from name
  address1: string;
  address2?: string;
  city: string;
  province?: string; // Optional
  country: string; // Use country code if possible, otherwise full name
  zip: string;
  phone?: string; // Optional
  name?: string; // Full name if first/last split fails
}

// Define the structure for the order payload
interface ShopifyOrderPayload {
  order: {
    email: string;
    financial_status: string; // e.g., 'paid', 'pending'
    line_items: {
        variant_id: number;
        quantity: number;
        price?: string;
        title?: string;
    }[];
    shipping_address?: ShopifyAddress;
    billing_address?: ShopifyAddress; // Optional, often same as shipping
    tags?: string; // Comma-separated string of tags
    note?: string; // Optional notes
    total_price?: string; // Optional: Total price of the order
  };
}

// Define the expected response structure from Shopify
interface ShopifyOrderResponse {
  order: {
    id: number;
    admin_graphql_api_id: string;
    name: string; // This is the order number like #1001
    // ... other fields you might need
  };
}

// Define the input structure for the createShopifyOrder function
interface CreateOrderInput {
  email: string;
  lineItems: {
    variantId: string | number; // Can be string or number initially
    quantity: number;
    price?: string | number;
    name?: string;
  }[];
  shippingAddress?: {
    name?: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      postal_code: string;
      country: string;
    };
  };
  financialStatus?: string;
  totalPrice?: number;
  tags?: string[] | string;
  note?: string;
}

// Function to create an order in Shopify
export async function createShopifyOrder(input: CreateOrderInput) {
  const shopifyStoreDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const adminApiAccessToken = process.env.SHOPIFY_ADMIN_API_ACCESS_TOKEN;
  const apiVersion = process.env.SHOPIFY_API_VERSION || '2024-07'; // Use a recent stable version

  if (!shopifyStoreDomain || !adminApiAccessToken) {
    throw new Error("Shopify domain or Admin API access token is not configured.");
  }

  // Prepare line items: Ensure variant_id is a number
  const shopifyLineItems = input.lineItems.map(item => {
    const variantIdString = String(item.variantId).replace('gid://shopify/ProductVariant/', '');
    const numericVariantId = parseInt(variantIdString, 10);

    if (isNaN(numericVariantId)) {
      console.error(`Invalid Shopify Variant ID format: ${item.variantId}`);
      // Decide how to handle: throw error, skip item, use default?
      // For now, let's throw an error to highlight the issue.
      throw new Error(`Invalid Shopify Variant ID format for item ${item.name || 'Unknown'}: ${item.variantId}`);
    }

    return {
      variant_id: numericVariantId,
      quantity: item.quantity,
      price: typeof item.price === 'number' ? item.price.toFixed(2) : item.price,
      title: item.name,
    };
  });

  // Prepare shipping address
  let shopifyShippingAddress: ShopifyAddress | undefined = undefined;
  if (input.shippingAddress?.address) {
    const nameParts = input.shippingAddress.name?.split(' ') || [];
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || ''; // Handle names with multiple parts

    shopifyShippingAddress = {
      first_name: firstName,
      last_name: lastName,
      name: input.shippingAddress.name || 'Customer', // Fallback full name
      address1: input.shippingAddress.address.line1,
      address2: input.shippingAddress.address.line2 || '',
      city: input.shippingAddress.address.city,
      zip: input.shippingAddress.address.postal_code,
      country: input.shippingAddress.address.country, // Consider mapping to country code if needed
    };
  }

  // Construct the order payload
  const payload: ShopifyOrderPayload = {
    order: {
      email: input.email,
      financial_status: input.financialStatus || "pending", // Default to pending if not specified
      line_items: shopifyLineItems,
      shipping_address: shopifyShippingAddress,
      tags: Array.isArray(input.tags) ? input.tags.join(', ') : input.tags,
      note: input.note,
      total_price: input.totalPrice?.toFixed(2), // Ensure total price is formatted correctly
    },
  };

  console.log("📦 Sending payload to Shopify:", JSON.stringify(payload, null, 2));

  try {
    const response = await fetch(`https://${shopifyStoreDomain}/admin/api/${apiVersion}/orders.json`, {
      method: "POST",
      headers: {
        "X-Shopify-Access-Token": adminApiAccessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseBody = await response.json();

    if (!response.ok) {
      console.error("❌ Shopify API Error Response:", JSON.stringify(responseBody, null, 2));
      // Extract more specific error messages if available
      const errorMessage = responseBody.errors ? JSON.stringify(responseBody.errors) : `HTTP error! status: ${response.status}`;
      throw new Error(`Shopify API request failed: ${errorMessage}`);
    }

    console.log("✅ Shopify Order Creation Response:", JSON.stringify(responseBody, null, 2));

    const typedResponse = responseBody as ShopifyOrderResponse;

    // Return relevant order details
    return {
      orderId: typedResponse.order.admin_graphql_api_id, // Use the GraphQL ID for consistency
      orderNumber: typedResponse.order.name, // This is the human-readable order number like #1001
      legacyOrderId: typedResponse.order.id, // The legacy REST API ID
    };

  } catch (error) {
    console.error("❌ Error creating Shopify order:", error);
    // Re-throw the error to be handled by the caller (e.g., the webhook)
    throw error;
  }
}
