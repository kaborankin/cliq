import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { stripe } from '@/lib/stripe';

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get('session_id');
    
    if (!sessionId) {
      console.error('Missing session_id parameter in request');
      return NextResponse.json(
        { error: 'Missing session_id parameter' },
        { status: 400 }
      );
    }
    
    console.log(`Processing order details request for session: ${sessionId}`);
    
    try {
      await dbConnect();
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Try to find order by Stripe session ID
    let order;
    try {
      order = await Order.findOne({ stripeSessionId: sessionId });
      console.log('Order search result:', order ? 'Found' : 'Not found');
    } catch (orderError) {
      console.error('Error searching for order:', orderError);
      return NextResponse.json(
        { error: 'Error retrieving order' },
        { status: 500 }
      );
    }
    
    if (!order) {
      // If not found by session ID, try to check Stripe directly
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        console.log('Stripe session retrieved:', {
          id: session.id,
          email: session.customer_details?.email || 
                (typeof session.customer === 'object' && session.customer && 'email' in session.customer ? session.customer.email : undefined),
          hasMetadata: !!session.metadata?.orderId
        });
        
        if (session.metadata?.orderId) {
          // Try to find by order ID in metadata
          const orderByMetadata = await Order.findOne({ 
            orderId: session.metadata.orderId 
          });
          
          if (orderByMetadata) {
            console.log('Order found by metadata orderId:', orderByMetadata.orderId, 'email:', orderByMetadata.email);
            // Make sure we include email from order or from session
            if (!orderByMetadata.email && session.customer_details?.email) {
              orderByMetadata.email = session.customer_details.email;
              await orderByMetadata.save();
            }
            return NextResponse.json({ order: orderByMetadata });
          }
        }
        
        // If we still don't have the order but have a valid session,
        // return some basic info from the session
        console.log('Creating fallback order data from Stripe session');
        return NextResponse.json({
          order: {
            id: session.id,
            orderNumber: session.metadata?.orderId || 'Processing',
            // Prioritize customer email from multiple possible sources
            email: session.customer_details?.email || 
                  (typeof session.customer === 'object' && session.customer && 'email' in session.customer ? session.customer.email : undefined) || 
                  (session.metadata?.email && session.metadata.email !== 'guest@example.com' ? session.metadata.email : '') ||
                  'No email provided',
            status: 'processing',
            total: session.amount_total ? session.amount_total / 100 : 0,
            items: [], // We don't have items here
            createdAt: new Date(session.created * 1000).toISOString(),
          }
        });
      } catch (stripeError) {
        console.error('Error retrieving Stripe session:', stripeError);
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }
    }
    
    console.log('Order found directly by stripeSessionId:', order.orderId, 'email:', order.email);
    
    // Ensure email is included - if available in order, use it
    // If not available in order but available in session, fetch from session and update
    if (!order.email || order.email === 'guest@example.com') {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        // Add a proper type guard to safely access the email property
        const sessionEmail = session.customer_details?.email || 
          (typeof session.customer === 'object' && session.customer && 'email' in session.customer ? 
            session.customer.email : undefined);
        
        if (sessionEmail && sessionEmail !== 'guest@example.com') {
          order.email = sessionEmail;
          await order.save();
          console.log('Updated order with email from session:', sessionEmail);
        }
      } catch (error) {
        console.error('Failed to update missing email:', error);
      }
    }

    // Retrieve the Stripe session to get customer details
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['customer'], // Expand the customer object
      });

      if (!session) {
        console.error(`Stripe session not found: ${sessionId}`);
        return NextResponse.json({ error: "Stripe session not found" }, { status: 404 });
      }

      // Safely access customer email
      let customerEmail: string | undefined;
      if (session.customer_details?.email) {
        customerEmail = session.customer_details.email;
      } else if (session.customer && typeof session.customer === 'object' && 'email' in session.customer && session.customer.email) {
        // Check if customer is an object and has an email property
        customerEmail = session.customer.email;
      }

      console.log('Stripe session retrieved:', {
        id: session.id,
        email: customerEmail || 'Email not available', // Use the safely accessed email
        hasMetadata: !!session.metadata?.orderId
      });

      // Check if the email from the session matches the order email
      if (customerEmail && order.email.toLowerCase() !== customerEmail.toLowerCase()) {
        console.warn(`Email mismatch: Order email (${order.email}) vs Stripe session email (${customerEmail})`);
        // Decide if this is an error or just a warning
        // For now, let's proceed but log the warning
      }

      // Return order details
      return NextResponse.json({
        orderId: order.orderId,
        status: order.status,
        paymentStatus: order.paymentStatus,
        items: order.items,
        total: order.total,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        email: order.email, // Return the email stored with the order
        shopifyOrderNumber: order.shopifyOrderNumber,
        // printfulOrderId: order.printfulOrderId, // Keep commented if Printful is removed
      });

    } catch (stripeError) {
      console.error(`Error retrieving Stripe session ${sessionId}:`, stripeError);
      // Return the order details even if Stripe session retrieval fails, but log the error
      return NextResponse.json({
        orderId: order.orderId,
        status: order.status,
        paymentStatus: order.paymentStatus,
        items: order.items,
        total: order.total,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        email: order.email,
        shopifyOrderNumber: order.shopifyOrderNumber,
        // printfulOrderId: order.printfulOrderId, // Keep commented if Printful is removed
        error: "Failed to retrieve Stripe session details"
      });
    }
    
  } catch (error) {
    console.error('Unhandled error in order details API:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
