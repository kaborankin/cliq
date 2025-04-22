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
export interface ShopifyOrderPayload {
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
export interface ShopifyOrderResponse {
  order: {
    id: number;
    admin_graphql_api_id: string;
    name: string; // This is the order number like #1001
    // ... other fields you might need
  };
}

// Define the input structure for the createShopifyOrder function
export interface CreateOrderInput {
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
export async function createShopifyOrder(orderData: CreateOrderInput): Promise<ShopifyOrderResponse> {
  console.log('🛍️ Creating Shopify order - Starting process');
  
  // Update variable names to match what's in the .env file
  const shopifyDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const shopifyAdminApiToken = process.env.SHOPIFY_ADMIN_API_TOKEN;
  const shopifyAdminApiVersion = process.env.SHOPIFY_ADMIN_API_VERSION || '2025-01';
  
  // Validate credentials with more detailed logging
  if (!shopifyDomain || !shopifyAdminApiToken) {
    console.error('❌ Missing Shopify credentials:', {
      hasDomain: !!shopifyDomain,
      hasApiToken: !!shopifyAdminApiToken,
      envKeys: Object.keys(process.env).filter(key => key.includes('SHOPIFY'))
    });
    throw new Error('Missing Shopify API credentials');
  }
  
  try {
    // Format line items for Shopify Admin API format with price included
    const lineItems = orderData.lineItems.map((item: {
      variantId: string | number;
      quantity: number;
      price?: string | number;
      name?: string;
    }) => {
      console.log(`📦 Processing line item: ${item.name}, Variant ID: ${item.variantId}, Quantity: ${item.quantity}, Price: ${item.price}`);
      
      // Ensure price is properly formatted and included
      const price = item.price ? 
        (typeof item.price === 'string' ? item.price : item.price.toString()) : 
        '0.00';
      
      return {
        variant_id: item.variantId,
        quantity: Number(item.quantity),
        price: price, // Ensure price is explicitly included
        name: item.name || "Product",
        title: item.name || "Product",
      };
    });
    
    console.log('📤 Sending Shopify order request with detailed line items:', 
      lineItems.map(item => ({
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: item.price,
        has_name: !!item.name,
        has_title: !!item.title
      }))
    );
    
    console.log('📤 Using REST API to create Shopify order');
    
    // REST API approach - more straightforward than GraphQL
    const shopifyRestApiUrl = `https://${shopifyDomain}/admin/api/${shopifyAdminApiVersion}/orders.json`;
    
    // Format tags properly - completely rewrite the tags handling
    let formattedTags = '';
    if (orderData.tags) {
      if (Array.isArray(orderData.tags)) {
        // For array format, filter out invalid tags and join with comma
        formattedTags = orderData.tags
          .filter((tag: string) => typeof tag === 'string' && tag.trim().length > 0)
          .map((tag: string) => {
            // Clean the tag string to remove problematic characters
            return tag.trim().replace(/[^\w\s-]/g, '').substring(0, 30);
          })
          .join(',');
      } else if (typeof orderData.tags === 'string') {
        // Split the string by commas, clean each tag, then rejoin
        formattedTags = orderData.tags
          .split(',')
          .map(tag => tag.trim().replace(/[^\w\s-]/g, '').substring(0, 30))
          .filter(tag => tag.length > 0)
          .join(',');
      }
    }
    
    // Strip out the long Stripe session ID completely
    if (formattedTags.includes('stripe_session_')) {
      formattedTags = 'stripe';
    }
    
    console.log('Using formatted tags:', formattedTags);
    
    const orderPayload = {
      order: {
        email: orderData.email,
        financial_status: orderData.financialStatus || "paid",
        line_items: lineItems,
        shipping_address: orderData.shippingAddress,
        tags: formattedTags, // Use simplified tags
        note: orderData.note,
        send_receipt: false,
        send_fulfillment_receipt: false,
        inventory_behaviour: "bypass" // Don't adjust inventory
      }
    };
    
    // Log the complete payload structure for debugging
    console.log('Complete Shopify order payload:', JSON.stringify(orderPayload, null, 2));
    
    console.log('Shopify order payload structure:', {
      email: orderPayload.order.email,
      financial_status: orderPayload.order.financial_status,
      line_item_count: orderPayload.order.line_items.length,
      line_item_sample: orderPayload.order.line_items.length > 0 ? 
        {
          variant_id: orderPayload.order.line_items[0].variant_id,
          quantity: orderPayload.order.line_items[0].quantity,
          has_title: !!orderPayload.order.line_items[0].title,
          has_name: !!orderPayload.order.line_items[0].name
        } : null,
      has_shipping: !!orderPayload.order.shipping_address,
      tags: orderPayload.order.tags // Log the formatted tags
    });
    
    const response = await fetch(shopifyRestApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': shopifyAdminApiToken
      },
      body: JSON.stringify(orderPayload)
    });
    
    const data = await response.json();
    
    // Improved error handling with better error formatting
    if (!response.ok) {
      console.error('❌ Shopify API error:', JSON.stringify(data, null, 2));
      
      // Format errors in a more readable way
      let errorMessage = 'Shopify API error: ';
      if (data.errors) {
        if (typeof data.errors === 'object') {
          // Format object errors
          errorMessage += Object.entries(data.errors)
            .map(([key, value]) => {
              // Handle arrays of error messages
              if (Array.isArray(value)) {
                return `${key}: ${value.join(', ')}`;
              }
              return `${key}: ${value}`;
            })
            .join('; ');
        } else {
          // Handle simple string errors
          errorMessage += data.errors;
        }
      } else {
        // Fallback to stringifying the whole response
        errorMessage += JSON.stringify(data);
      }
      
      throw new Error(errorMessage);
    }
    
    console.log(`✅ Shopify order created successfully:`, data.order?.id);
    
    return {
      order: {
        id: data.order?.id || 0,
        admin_graphql_api_id: data.order?.admin_graphql_api_id || '',
        name: data.order?.name || data.order?.order_number || ''
      }
    };
  } catch (error) {
    const apiError = error as ApiError; // Type assertion
    console.error('❌ Shopify order creation error:', apiError);
    throw error;
  }
}

// Import necessary modules and define interfaces
// ... existing code at the top of the file ...

// Define better interface types for API responses and data
interface ApiError {
  status?: number;
  response?: { data?: unknown; status?: number };
  message?: string;
  [key: string]: unknown;
}

// ...rest of existing code...
