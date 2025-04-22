import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe"; // Re-add this import for types
import { CartItem } from '@/types/Product';
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import { enhanceCartItems } from "@/lib/utils/order-routing";
import { stripe } from "@/lib/stripe"; // Import the shared instance

// Remove local Stripe initialization
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
//   apiVersion: "2024-12-18.acacia",
//   typescript: true,
// });

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    
    // Add better error handling for JSON parsing
    let body;
    try {
      body = await req.json();
    } catch (jsonError) {
      console.error("Failed to parse request body as JSON:", jsonError);
      return NextResponse.json(
        { error: "Invalid request format. Please provide valid JSON data." },
        { status: 400 }
      );
    }
    
    console.log("Received checkout request:", body);
    
    // Validate required fields
    const { items } = body;
    const email = body.email || null; // Make email optional
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "No valid items provided in the request" },
        { status: 400 }
      );
    }

    const { shippingAddress, billingAddress } = body;
    
    const origin = req.headers.get("origin") || 
                   process.env.NEXT_PUBLIC_APP_URL || 
                   "http://localhost:3000";
    
    try {
      await updateInventory(items, origin);
    } catch (error) {
      console.error("Inventory update error:", error);
    }

    const enhancedItems = await enhanceCartItems(items);
    
    const provider = 'shopify';
    console.log(`Order provider set to: ${provider}`);
    
    const orderId = `order-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    
    const order = await Order.create({
      email: email || 'checkout@example.com',
      items: enhancedItems.map(item => ({
        product_id: item.id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        external_variant_id: item.external_variant_id || null,
        fulfillment_provider: 'shopify'
      })),
      shippingAddress: shippingAddress || {
        name: "Guest User",
        address: {
          line1: billingAddress?.address?.line1 || "Not provided",
          city: billingAddress?.address?.city || "Not provided",
          country: billingAddress?.address?.country || "Not provided",
          postal_code: billingAddress?.address?.postal_code || "Not provided"
        }
      },
      provider: provider,
      status: "pending",
      orderId: orderId,
      createdAt: new Date(),
    });

    console.log(`Created order in database with ID: ${order._id}, orderId: ${orderId}`);

    const line_items = enhancedItems.map((item: CartItem) => {
      const quantity = typeof item.quantity === 'number' && item.quantity > 0 
        ? item.quantity 
        : 1;

      const unitAmount = Math.round(parseFloat(item.price) * 100);
      
      if (isNaN(unitAmount) || unitAmount <= 0) {
        throw new Error(`Invalid price for item ${item.productName || 'Unknown Product'}`);
      }

      const shopifyVariantId = item.external_variant_id || String(item.variant_id);
      const shopifyProductId = String(item.id);

      return {
        price_data: {
          currency: "gbp",
          unit_amount: unitAmount,
          product_data: {
            name: item.productName || 'Unnamed Product',
            description: item.description || `${item.productName}${item.size ? ` - Size: ${item.size}` : ''}`,
            images: item.thumbnail ? [item.thumbnail] : undefined,
            metadata: {
              provider: 'shopify',
              shopifyVariantId: shopifyVariantId,
              shopifyProductId: shopifyProductId,
            }
          },
        },
        quantity,
      };
    });

    const totalAmount = line_items.reduce((sum, item) => {
      return sum + (item.price_data.unit_amount * item.quantity);
    }, 0);

    const totalAmountPounds = totalAmount / 100;

    const paymentMethods: Stripe.Checkout.SessionCreateParams.PaymentMethodType[] = ['card'];

    if (totalAmountPounds >= 4 && totalAmountPounds <= 1000) {
      paymentMethods.push('afterpay_clearpay');
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      billing_address_collection: 'required', // Ensure we collect billing info
      shipping_address_collection: {
        allowed_countries: ["GB", "US", "CA", "AU", "NZ", "FR", "DE", "IT", "ES"],
      },
      line_items,
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
      metadata: {
        orderId: orderId,
        orderDbId: order._id.toString(),
      },
    });

    return NextResponse.json({ url: session.url });

  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : "Checkout failed" 
      },
      { status: 500 }
    );
  }
}

async function updateInventory(items: CartItem[], origin: string) {
  try {
    const shopifyItems = items.filter(item => 
      (item.isShopify === true) || 
      (typeof item.external_variant_id === 'string' && 
       item.external_variant_id.startsWith('gid://shopify'))
    );
    
    if (shopifyItems.length === 0) {
      console.log('No Shopify items for inventory update');
      return;
    }
    
    const validShopifyItems = shopifyItems.filter(item => {
      const variantId = item.external_variant_id || String(item.variant_id);
      const isValid = variantId && variantId !== '0';
      
      if (!isValid) {
        console.log(`Skipping inventory update for invalid variant ID: ${JSON.stringify({
          id: item.id,
          name: item.name,
          variantId
        })}`);
      }
      
      return isValid;
    });
    
    if (validShopifyItems.length === 0) {
      console.log('No valid Shopify items for inventory update after filtering');
      return;
    }
    
    const inventoryUpdates = validShopifyItems.map(item => ({
      variantId: item.external_variant_id || String(item.variant_id),
      quantity: -Math.abs(item.quantity)
    }));

    if (inventoryUpdates.length === 0) {
      console.log('No valid inventory updates to process');
      return;
    }

    const absoluteUrl = `${origin}/api/shopify/inventory/update`;
    console.log(`Making inventory update request to: ${absoluteUrl}`);
    
    const response = await fetch(absoluteUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ updates: inventoryUpdates })
    });

    const data = await response.json();

    if (!response.ok && !data.warning) {
      throw new Error(data.error || 'Failed to update inventory');
    }

    if (data.warning) {
      console.warn(data.warning);
    }

    return data;
  } catch (error) {
    console.error("Inventory update failed but continuing checkout:", error);
  }
}