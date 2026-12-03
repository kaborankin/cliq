import { NextResponse } from "next/server";
import type Stripe from "stripe";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import { createShopifyOrder } from "@/lib/utils/shopify-order";
import { sendOrderConfirmationEmail } from "@/lib/utils/email";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret) return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" &&
      event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ received: true });
  }

  const eventSession = event.data.object;
  if (eventSession.mode !== "payment" || eventSession.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const orderId = eventSession.metadata?.orderId;
  if (!orderId) return NextResponse.json({ received: true });

  try {
    await dbConnect();
    const order = await Order.findOne({ orderId });
    if (order?.shopifyOrderId && order.stripeSessionId === eventSession.id) {
      return NextResponse.json({ received: true });
    }

    // Use the client's pinned Stripe API version for shipping fields.
    const session = await stripe.checkout.sessions.retrieve(eventSession.id);
    const shipping = session.shipping_details;
    const address = shipping?.address;
    const name = shipping?.name?.trim();
    const email = session.customer_details?.email;
    if (!order || session.metadata?.orderId !== orderId || session.payment_status !== "paid" ||
        order.id !== session.metadata?.orderDbId ||
        order.stripeSessionId !== session.id || session.currency !== "gbp" ||
        typeof order.checkoutAmount !== "number" || order.checkoutAmount !== session.amount_total ||
        !email || !name || !address?.line1 || !address.city || !address.country || !address.postal_code) {
      console.error("Paid checkout requires reconciliation", { orderId });
      return NextResponse.json({ error: "Order could not be verified" }, { status: 409 });
    }

    const shippingAddress = {
      name,
      address: {
        line1: address.line1,
        line2: address.line2 ?? undefined,
        city: address.city,
        postal_code: address.postal_code,
        country: address.country,
      },
    };

    // Persist the claim before calling Shopify. An ambiguous response needs reconciliation
    // because retrying the mutation could create a second order and decrement stock again.
    const claim = await Order.updateOne({
      _id: order.id,
      status: "pending",
      shopifyOrderId: null,
      shopifySyncStartedAt: null,
    }, {
      status: "paid",
      paymentStatus: "paid",
      shopifySyncStartedAt: new Date(),
      email,
      shippingAddress,
      updatedAt: new Date(),
    });

    if (!claim.modifiedCount) {
      const synced = await Order.exists({ _id: order.id, shopifyOrderId: { $type: "string" } });
      if (synced) return NextResponse.json({ received: true });
      return NextResponse.json({ error: "Shopify sync needs confirmation" }, { status: 503 });
    }

    const [firstName, ...lastName] = name.split(/\s+/);
    const created = await createShopifyOrder({
      orderId,
      email,
      items: order.items.map((item: { external_variant_id: string; quantity: number; price: string }) => ({
        variantId: item.external_variant_id,
        quantity: item.quantity,
        price: item.price,
      })),
      shippingAddress: {
        firstName,
        lastName: lastName.join(" "),
        address1: address.line1,
        address2: address.line2 ?? undefined,
        city: address.city,
        provinceCode: address.state ?? undefined,
        countryCode: address.country,
        zip: address.postal_code,
      },
    });

    await Order.updateOne({ _id: order.id }, {
      shopifyOrderId: created.id,
      shopifyOrderNumber: created.name,
      updatedAt: new Date(),
    });

    try {
      const sent = await sendOrderConfirmationEmail({
        email,
        orderNumber: created.name,
        orderDetails: {
          items: order.items,
          total: order.checkoutAmount / 100,
          shippingAddress,
          date: new Date(),
        },
      });
      if (!sent) console.error("Order confirmation email failed", { orderId });
    } catch {
      console.error("Order confirmation email failed", { orderId });
    }

    return NextResponse.json({ received: true });
  } catch {
    console.error("Paid checkout processing failed", { orderId });
    return NextResponse.json({ error: "Order processing failed" }, { status: 500 });
  }
}
