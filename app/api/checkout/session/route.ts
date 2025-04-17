import { NextRequest, NextResponse } from "next/server";
// Remove direct Stripe import if not needed for types elsewhere
import Stripe from "stripe";
import { stripe } from "@/lib/stripe"; // This import should now work
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order"; // Assuming this is the correct Order model
import mongoose from "mongoose";

// Define a type for the expected order structure if not fully inferred
interface FoundOrder {
    _id: mongoose.Types.ObjectId; // Using proper mongoose type - Removed duplicate _id
    orderId: string;
    stripeSessionId?: string;
    paymentStatus: string;
    status: string;
    email: string;
    items: Array<{
        product_id: string | number;
        variant_id: string | number;
        quantity: number;
        price: string | number; // Consider using number if always numeric after fetch
        name: string;
        external_variant_id?: string | null;
        // Add other item fields as needed
    }>;
    shippingAddress?: {
        name?: string;
        address: {
            line1?: string;
            line2?: string;
            city?: string;
            postal_code?: string;
            country?: string;
        };
    };
    totalAmount?: number; // Add if you store total amount
    createdAt: Date;
    updatedAt?: Date;
    shopifyOrderId?: string; // Keep Shopify fields
    shopifyOrderNumber?: string;
    provider: string; // Should default to 'shopify'
    // Add other fields from your Order schema
    [key: string]: unknown; // Allow other properties with safer unknown type
}

export async function GET(req: NextRequest) {
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json(
      { error: "Missing session_id parameter" },
      { status: 400 }
    );
  }

  try {
    console.log(`🔍 Verifying Stripe session: ${sessionId}`);
    // Verify the session ID with Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['line_items.data.price.product', 'customer'] // Expand necessary fields
    });

    // Check if payment was successful
    if (session.payment_status !== "paid") {
      console.warn(`⚠️ Session ${sessionId} payment status is ${session.payment_status}`);
      return NextResponse.json(
        { error: "Payment not successful for this session" },
        { status: 402 } // Payment Required status
      );
    }

    console.log(`✅ Stripe session ${sessionId} verified, payment status: paid`);

    // Retrieve the orderId from session metadata
    const orderId = session.metadata?.orderId;
    if (!orderId) {
        console.error(`❌ No orderId found in metadata for session: ${sessionId}`);
        throw new Error("Order ID missing from session metadata");
    }

    console.log(`🔎 Searching for order with orderId: ${orderId}`);

    // Find the order in the database using the orderId from metadata
    // Explicitly cast the result to the expected type
    const order = await Order.findOne({ orderId }).lean() as FoundOrder | null;

    // Check if the order exists
    if (!order) {
      console.error(`❌ Order not found in database for orderId: ${orderId}`);
      // Consider if this should be a 404 or 500 error
      return NextResponse.json(
        { error: `Order not found for session ${sessionId}` },
        { status: 404 }
      );
    }

    // Now TypeScript knows 'order' is not null here and has an _id
    console.log(`✅ Found order: ${order._id} with status ${order.status}`);

    // Format order data for the response, ensuring no Printful fields
    const formattedOrder = {
      orderId: order.orderId,
      orderDbId: order._id.toString(), // Use _id safely
      status: order.status,
      paymentStatus: order.paymentStatus,
      email: order.email,
      items: order.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        // Include other relevant item details if needed
      })),
      shippingAddress: order.shippingAddress,
      totalAmount: order.totalAmount, // Include if available
      createdAt: order.createdAt,
      shopifyOrderNumber: order.shopifyOrderNumber, // Include Shopify order number
    };

    console.log(`📦 Returning formatted order data for orderId: ${orderId}`);

    return NextResponse.json({ order: formattedOrder });
  } catch (error) {
    console.error(`❌ Error retrieving session or order for session ${sessionId}:`, error);
    // Distinguish Stripe errors from database errors if possible
    const errorMessage = error instanceof Error ? error.message : "Failed to retrieve order details";
    // Use Stripe's status code if available, default to 500
    // Use StripeRawError type for the assertion
    const status = (error as Stripe.StripeRawError)?.statusCode || 500;

    return NextResponse.json(
      { error: errorMessage },
      { status: status } // Use the declared status variable
    );
  }
}
