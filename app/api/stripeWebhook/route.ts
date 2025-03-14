import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from "stripe";
import { handleApiError } from '@/lib/utils/apiUtils';
import { createOrder } from '@/lib/services/orderService';
import { sendOrderConfirmationEmail, sendAdminNotificationEmail } from '@/lib/services/emailService';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const stripeApi = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-12-18.acacia' });
const ADMIN_EMAIL = 'support@primedep.com';

export interface StripeError {
  message: string;
}

interface StripeCustomer {
  email: string | null;
}

export async function POST(req: Request) {
  const body = await req.text();
  const headerList = await headers();
  const signature = headerList.get('Stripe-Signature') as string;

  let event;

  try {
    event = stripeApi.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error: unknown) {
    const stripeError = error as StripeError;
    handleApiError(stripeError, 'Error in construct event');
    await sendAdminNotificationEmail({
      subject: 'Webhook Error',
      message: `Failed to process Stripe webhook: ${stripeError.message}`,
      email: ADMIN_EMAIL
    });
    return new NextResponse(`Webhook Error: ${stripeError.message}`, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    try {
      const session = event.data.object;
      console.log("Stripe checkout successful, processing order", session);

      const lineItems = await stripeApi.checkout.sessions.listLineItems(session.id, {limit: 100});

      if(!lineItems?.data || lineItems.data.length === 0) {
        console.log("No line items found for session", session.id);
        await sendAdminNotificationEmail({
          subject: 'Order Processing Issue',
          message: `No line items found for session ${session.id}`,
          email: ADMIN_EMAIL
        });
        return new NextResponse(null, {status: 200});
      }

      // Retrieve customer information
      const customerResponse = await stripeApi.customers.retrieve(session.customer as string);
      if (!customerResponse) {
        console.error("Customer not found for session", session.id);
        await sendAdminNotificationEmail({
          subject: 'Order Processing Issue',
          message: `Customer not found for session ${session.id}`,
          email: ADMIN_EMAIL
        });
        return new NextResponse(null, { status: 200 });
      }

      let customer: StripeCustomer | null = null;
      if ('email' in customerResponse) {
        customer = customerResponse as StripeCustomer;
      }

      if (!session.shipping_details) {
        console.error("No shipping details available for session", session.id);
        await sendAdminNotificationEmail({
          subject: 'Order Processing Issue',
          message: `No shipping details for session ${session.id}`,
          email: ADMIN_EMAIL
        });
        return new NextResponse(null, {status: 200});
      }

      const shipping = session.shipping_details;
      
      // Determine which items go to which provider based on metadata
      const printfulItems = [];
      const shopifyItems = [];
      
      for (const item of lineItems.data) {
        // Check metadata from the price object or the product object
        const metadata = item.price?.metadata || {};
        
        if (metadata.provider === 'shopify' || item.description?.toLowerCase().includes('shopify')) {
          const variantId = metadata.shopifyVariantId || item.price?.product;
          // Safely convert variantId to a number, defaulting to 0 if it's not a valid number
          const productId = metadata.shopifyProductId || variantId;
          const variantIdNumber = typeof variantId === 'string' ? parseInt(variantId, 10) : 0;
          const productIdNumber = typeof productId === 'string' ? parseInt(productId, 10) : 0;

          shopifyItems.push({
            variant_id: variantIdNumber,
            product_id: productIdNumber,
            quantity: item.quantity || 1,
          });
        } else {
          // Default to Printful if not specified
          printfulItems.push({
            variant_id: parseInt(metadata.printfulVariantId || item.price?.product as string),
            product_id: parseInt(metadata.printfulProductId || item.price?.product as string),
            quantity: item.quantity || 1,
          });
        }
      }

      const orderData = {
        items: printfulItems.length ? printfulItems : shopifyItems,
        address_to: {
          first_name: shipping.name?.split(' ')[0] || '',
          last_name: shipping.name?.split(' ')[1] || '',
          email: customer?.email || '',
          country: shipping.address?.country || '',
          address1: shipping.address?.line1 || '',
          city: shipping.address?.city || '',
          zip: shipping.address?.postal_code || '',
        },
        external_id: session.id,
        shipping: {
          name: shipping.name,
          address: {
            line1: shipping.address?.line1 || null,
            city: shipping.address?.city || null,
            country: shipping.address?.country || null,
            postal_code: shipping.address?.postal_code || null,
          }
        },
        orderTotal: session.amount_total ? session.amount_total / 100 : 0,
        currency: session.currency || 'gbp'
      };

      // Process orders based on which items we have
      if (printfulItems.length > 0) {
        console.log("Sending order to Printful", { ...orderData, items: printfulItems });
        await createOrder({ ...orderData, items: printfulItems }, 'printful');
      }
      
      if (shopifyItems.length > 0) {
        console.log("Sending order to Shopify", { ...orderData, items: shopifyItems });
        await createOrder({ ...orderData, items: shopifyItems }, 'shopify');
      }

      // Send confirmation emails
      if (customer?.email) {
        await sendOrderConfirmationEmail({
          email: customer.email,
          orderId: session.id,
          orderDetails: {
            items: lineItems.data.map(item => ({
              name: item.description || 'Product',
              quantity: item.quantity || 1,
              price: `£${((item.amount_total || 0) / 100).toFixed(2)}`,
            })),
            total: `£${((session.amount_total || 0) / 100).toFixed(2)}`,
            shipping: `${shipping.address?.line1}, ${shipping.address?.city}, ${shipping.address?.postal_code}`
          }
        });
      }

      // Send admin notification
      await sendAdminNotificationEmail({
        subject: 'New Order Received',
        message: `New order ${session.id} processed successfully for ${customer?.email}`,
        email: ADMIN_EMAIL,
        orderDetails: {
          id: session.id,
          customer: customer?.email || 'Unknown',
          total: `£${((session.amount_total || 0) / 100).toFixed(2)}`,
          printfulItems: printfulItems.length,
          shopifyItems: shopifyItems.length
        }
      });

      return new NextResponse(null, { status: 200 });

    } catch (error: unknown) {
      const stripeError = error as StripeError;
      handleApiError(stripeError, 'Error processing order in webhook');
      
      // Notify admin about the error
      await sendAdminNotificationEmail({
        subject: 'Order Processing Error',
        message: `Failed to process order: ${stripeError.message}`,
        email: ADMIN_EMAIL
      });
      
      return new NextResponse(`Webhook Error: ${stripeError.message}`, { status: 500 });
    }
  }

  return new NextResponse(null, { status: 200 });
}