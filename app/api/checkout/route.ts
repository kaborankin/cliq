// app/api/checkout/route.ts
import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { CartItem } from '@/types/Product'; // Fixed casing from 'product' to 'Product'
import dbConnect from "@/lib/dbConnect"; // new import
import Order from "@/models/Order";      // new import

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-12-18.acacia", // Update to supported version
  typescript: true,
});

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin") || process.env.BASE_URL;
    if (!origin) {
      throw new Error("Missing origin");
    }

    const body = await req.json();
    console.log("Received checkout request:", body);

    if (!body?.items?.length) {
      return NextResponse.json(
        { error: "No items provided" },
        { status: 400 }
      );
    }

    // New: Validate that an email is provided
    if (!body.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // New: Validate email format using regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Connect to the database and store/update the order with email
    await dbConnect();
    await Order.create({
      email: body.email,
      items: body.items,
      orderId: `order_${Date.now()}`,
      status: "pending",
      createdAt: new Date(),
    });

    // Transform and validate items
    const line_items = body.items.map((item: CartItem) => {
      // Ensure quantity is a valid number
      const quantity = typeof item.quantity === 'number' && item.quantity > 0 
        ? item.quantity 
        : 1; // Default to 1 if invalid

      const unitAmount = Math.round(parseFloat(item.price) * 100);
      
      if (isNaN(unitAmount) || unitAmount <= 0) {
        throw new Error(`Invalid price for item ${item.productName || 'Unknown Product'}`);
      }

      return {
        price_data: {
          currency: "gbp",
          unit_amount: unitAmount,
          product_data: {
            name: item.productName || 'Unnamed Product',
            description: item.description || `${item.productName}${item.size ? ` - Size: ${item.size}` : ''}`,
            images: item.thumbnail ? [item.thumbnail] : undefined,
            metadata: {
              printfulVariantId: item.variant_id?.toString() || ''
            }
          },
        },
        quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: "payment",
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      customer_email: body.email, // use the provided email with no fallback
      metadata: {
        orderId: `order_${Date.now()}`,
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