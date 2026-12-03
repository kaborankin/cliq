import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import { stripe } from "@/lib/stripe";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId)) {
    return NextResponse.json({ error: "Invalid checkout session" }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.mode !== "payment" || session.payment_status !== "paid" || !session.metadata?.orderId) {
      return NextResponse.json({ error: "Payment could not be verified" }, { status: 404 });
    }

    await dbConnect();
    const order = await Order.findOne({ orderId: session.metadata.orderId });
    if (!order || (order.stripeSessionId && order.stripeSessionId !== session.id) ||
        (session.metadata.orderDbId && order.id !== session.metadata.orderDbId)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      order: {
        id: order.orderId,
        orderNumber: order.shopifyOrderNumber ?? order.orderNumber ?? order.orderId,
        email: session.customer_details?.email,
        status: order.shopifyOrderId ? order.status : "processing",
        total: (session.amount_total ?? 0) / 100,
        items: order.items.map((item: { name: string; quantity: number; price: string | number }) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        createdAt: order.createdAt,
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Order details unavailable" }, { status: 503 });
  }
}
