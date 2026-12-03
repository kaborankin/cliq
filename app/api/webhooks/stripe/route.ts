import { NextResponse } from "next/server";
import type Stripe from "stripe";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import CheckoutReview from "@/models/CheckoutReview";
import { createShopifyOrder, ShopifyOrderRejected } from "@/lib/utils/shopify-order";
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
      event.type !== "checkout.session.async_payment_succeeded" &&
      event.type !== "checkout.session.async_payment_failed") {
    return NextResponse.json({ received: true });
  }

  const eventSession = event.data.object;
  const failed = event.type === "checkout.session.async_payment_failed";
  if (eventSession.mode !== "payment" || (!failed && eventSession.payment_status !== "paid")) {
    return NextResponse.json({ received: true });
  }

  const orderId = eventSession.metadata?.orderId;
  if (!orderId) return NextResponse.json({ received: true });

  try {
    await dbConnect();
    if (failed) {
      await Order.updateOne({
        orderId,
        stripeSessionId: eventSession.id,
        status: "pending",
        paymentStatus: "pending",
      }, { paymentStatus: "failed", updatedAt: new Date() });
      return NextResponse.json({ received: true });
    }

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
    if (session.id !== eventSession.id || session.livemode !== eventSession.livemode ||
        session.mode !== "payment" || session.payment_status !== "paid" ||
        session.metadata?.orderId !== orderId) {
      return NextResponse.json({ error: "Order could not be verified" }, { status: 409 });
    }

    let reviewReason;
    if (!order || order.stripeSessionId !== session.id ||
        (session.metadata?.orderDbId && order.id !== session.metadata.orderDbId)) {
      reviewReason = "unmatched_order";
    } else if (typeof order.checkoutAmount !== "number") {
      reviewReason = "legacy_quote";
    } else if (order.id !== session.metadata?.orderDbId ||
        session.currency !== "gbp" || order.checkoutAmount !== session.amount_total) {
      reviewReason = "quote_mismatch";
    } else if (!email || !name || !address?.line1 || !address.city || !address.country || !address.postal_code) {
      reviewReason = "missing_shipping";
    }

    if (reviewReason || !order || !email || !name || !address?.line1 ||
        !address.city || !address.country || !address.postal_code) {
      await CheckoutReview.updateOne({ _id: session.id }, {
        $setOnInsert: { orderId, amount: session.amount_total, currency: session.currency, reason: reviewReason ?? "missing_shipping" },
      }, { upsert: true, runValidators: true });
      console.error("Paid checkout requires reconciliation", { orderId, reason: reviewReason });
      return NextResponse.json({ received: true });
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
      shopifySyncState: "processing",
      email,
      shippingAddress,
      updatedAt: new Date(),
    });

    if (!claim.modifiedCount) {
      const synced = await Order.exists({ _id: order.id, shopifyOrderId: { $type: "string" } });
      if (synced) return NextResponse.json({ received: true });
      if (order.shopifySyncState === "rejected" || order.shopifySyncState === "uncertain") {
        return NextResponse.json({ received: true });
      }
      return NextResponse.json({ error: "Shopify sync needs confirmation" }, { status: 503 });
    }

    const [firstName, ...lastName] = name.split(/\s+/);
    let created: Awaited<ReturnType<typeof createShopifyOrder>>;
    try {
      created = await createShopifyOrder({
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

      const saved = await Order.updateOne({ _id: order.id, shopifyOrderId: null }, {
        shopifyOrderId: created.id,
        shopifyOrderNumber: created.name,
        shopifySyncState: "synced",
        updatedAt: new Date(),
      });
      if (!saved.modifiedCount) return NextResponse.json({ received: true });
    } catch (error) {
      const state = error instanceof ShopifyOrderRejected ? "rejected" : "uncertain";
      await Order.updateOne({ _id: order.id, shopifyOrderId: null }, {
        shopifySyncState: state,
        updatedAt: new Date(),
      });
      console.error("Shopify order requires reconciliation", { orderId, state });
      return NextResponse.json({ received: true });
    }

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
