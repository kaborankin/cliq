// app/api/checkout/route.ts
import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { CartItem } from '@/types/Product';
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-12-18.acacia",
  typescript: true,
});

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    console.log("Received checkout request:", body);
    
    const { items, email, shippingAddress, billingAddress } = body;
    
    // Extract origin from request headers or use environment variable
    const origin = req.headers.get("origin") || 
                   process.env.NEXT_PUBLIC_APP_URL || 
                   "http://localhost:3000";
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
    }

    // Comment out or remove these email validations
    // if (!email) {
    //   return NextResponse.json({ error: "Email is required" }, { status: 400 });
    // }

    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // if (!emailRegex.test(email)) {
    //   return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    // }


    // Determine the correct provider based on the items
    const provider = determineProvider(items);
    
    // Create order in database but don't need to capture the return value
    await Order.create({
      email: email || 'checkout@example.com', // Provide a default if email is not provided
      items: items.map(item => ({
        product_id: item.id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        price: item.price,
        name: item.name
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
      provider: provider || "shopify",
      status: "pending",
      orderId: `order-${Date.now()}`,
      createdAt: new Date(),
    });

    // Transform and validate items
    const line_items = items.map((item: CartItem) => {
      // Ensure quantity is a valid number
      const quantity = typeof item.quantity === 'number' && item.quantity > 0 
        ? item.quantity 
        : 1; // Default to 1 if invalid

      const unitAmount = Math.round(parseFloat(item.price) * 100);
      
      if (isNaN(unitAmount) || unitAmount <= 0) {
        throw new Error(`Invalid price for item ${item.productName || 'Unknown Product'}`);
      }

      // Determine provider based on item source with fallback to printful
      const provider = item.isShopify === true ? 'shopify' : 'printful';
      const variantIdField = item.isShopify === true ? 'shopifyVariantId' : 'printfulVariantId';
      const productIdField = item.isShopify === true ? 'shopifyProductId' : 'printfulProductId';

      return {
        price_data: {
          currency: "gbp",
          unit_amount: unitAmount,
          product_data: {
            name: item.productName || 'Unnamed Product',
            description: item.description || `${item.productName}${item.size ? ` - Size: ${item.size}` : ''}`,
            images: item.thumbnail ? [item.thumbnail] : undefined,
            metadata: {
              provider,
              [variantIdField]: item.variant_id?.toString() || '',
              [productIdField]: item.id?.toString() || '',
            }
          },
        },
        quantity,
      };
    });

     // Calculate total order amount in pence
     const totalAmount = line_items.reduce((sum, item) => {
      return sum + (item.price_data.unit_amount * item.quantity);
    }, 0);

    // Convert to pounds for comparison with Clearpay limits
    const totalAmountPounds = totalAmount / 100;
    
    // Define payment methods based on order amount
    // Clearpay is only available for orders between £4 and £1,000
    const paymentMethods = ['card'];
    if (totalAmountPounds >= 4 && totalAmountPounds <= 1000) {
      paymentMethods.push('afterpay_clearpay');
    }

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: "payment",
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      ...(email && email !== 'guest@example.com' ? { customer_email: email } : {}),
      metadata: {
        orderId: `order-${Date.now()}`,
      },
      shipping_address_collection: {
        allowed_countries: ['GB'],
      },
      billing_address_collection: 'required',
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

// Define an extended interface for CartItems that might include external_variant_id
interface ExtendedCartItem extends CartItem {
  external_variant_id?: string;
}

// Helper function to determine provider based on items
function determineProvider(items: CartItem[]): string {
  // Check if any items have external_variant_id starting with 'gid://shopify'
  const isShopify = items.some(item => {
    // Cast to the extended interface instead of using any
    const extendedItem = item as ExtendedCartItem;
    return extendedItem.external_variant_id && 
           typeof extendedItem.external_variant_id === 'string' && 
           extendedItem.external_variant_id.startsWith('gid://shopify');
  });
  
  return isShopify ? "shopify" : "printful";
}