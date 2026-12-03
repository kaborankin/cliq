import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import { parseCheckoutCart, quoteCheckout } from "@/lib/utils/checkout";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const quantities = parseCheckoutCart(await req.json().catch(() => null));
  if (!quantities) {
    return NextResponse.json({ error: "Invalid cart. Please check the selected variants and quantities." }, { status: 400 });
  }

  try {
    const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!configuredUrl || !process.env.STRIPE_SECRET_KEY) throw new Error("Checkout configuration missing");
    const appUrl = new URL(configuredUrl);
    if (!["https:", "http:"].includes(appUrl.protocol)) throw new Error("Invalid app URL");

    const items = await quoteCheckout(quantities);
    if (!items) {
      return NextResponse.json({ error: "A cart item is unavailable or cannot be purchased in GBP." }, { status: 409 });
    }

    await dbConnect();
    const order = await Order.create({
      orderId: randomUUID(),
      email: "checkout@example.com",
      checkoutAmount: items.reduce((sum, item) => sum + item.unitAmount * item.quantity, 0),
      items: items.map(item => ({
        product_id: item.productId,
        variant_id: item.id,
        external_variant_id: item.id,
        quantity: item.quantity,
        price: (item.unitAmount / 100).toFixed(2),
        name: item.name,
        fulfillment_provider: "shopify",
      })),
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      billing_address_collection: "required",
      shipping_address_collection: {
        allowed_countries: ["GB", "US", "CA", "AU", "NZ", "FR", "DE", "IT", "ES"],
      },
      line_items: items.map(item => ({
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: item.unitAmount,
          product_data: { name: item.name },
        },
      })),
      mode: "payment",
      success_url: appUrl.origin + "/checkout/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: appUrl.origin + "/checkout/cancel",
      metadata: { orderId: order.orderId, orderDbId: order.id },
    }, { idempotencyKey: order.orderId });

    await Order.updateOne({ _id: order.id }, { stripeSessionId: session.id });
    if (!session.url) throw new Error("Stripe did not return a checkout URL");
    return NextResponse.json({ url: session.url });
  } catch {
    console.error("Checkout session creation failed");
    return NextResponse.json({ error: "Checkout is temporarily unavailable." }, { status: 500 });
  }
}
