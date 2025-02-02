import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import  Stripe  from "stripe";
import { handleApiError } from '@/lib/utils/apiUtils';
import { createOrder } from '@/lib/services/orderService';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const stripeApi = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-12-18.acacia' });

export interface StripeError {
  message: string;
}

interface StripeCustomer {
  email: string | null;
}

// Removed unused StripeProduct interface
// interface StripeProduct {
//     id: string;
//     metadata?: StripeProductMetadata
// }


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
    return new NextResponse(`Webhook Error: ${stripeError.message}`, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    try {
      const session = event.data.object;
      console.log("Stripe checkout successful, processing order", session);


       const lineItems = await stripeApi.checkout.sessions.listLineItems(session.id, {limit: 100});


       if(!lineItems?.data || lineItems.data.length === 0) {
         console.log("No line items found for session", session.id);
          return new NextResponse(null, {status: 200})
       }
      // Transform line items to a suitable format for Printful
       const orderItems = lineItems.data.map(lineItem => ({
           quantity: lineItem.quantity || 1,
           variant_id: parseInt(lineItem.price?.product as string),
           product_id:  parseInt(lineItem.price?.product as string),
       }))

       // Extract customer information from the session
       const customerResponse = await stripeApi.customers.retrieve(session.customer as string);

       if(!customerResponse) {
            console.error("Customer not found for session", session.id);
            return new NextResponse(null, {status: 200})
         }

      let customer : StripeCustomer | null = null;

      if ('email' in customerResponse){
           customer = customerResponse as StripeCustomer
      }

        if (!customer) {
            console.error("Customer not found for session", session.id);
            return new NextResponse(null, { status: 200 });
        }

      if(!session.shipping_address_collection || !session.shipping_address_collection.allowed_countries){
        console.error("No shipping address available for session", session.id);
          return new NextResponse(null, {status: 200})
      }

    const shipping = session.shipping_details;


    const orderData = {
      items: orderItems,
      address_to: {
        first_name: shipping?.name?.split(' ')[0] || '',
         last_name: shipping?.name?.split(' ')[1] || '',
          email: customer.email || '',
         country: shipping?.address?.country || '',
        address1: shipping?.address?.line1 || '',
        city: shipping?.address?.city || '',
        zip: shipping?.address?.postal_code || '',
      },
      external_id: session.id,
      shipping: {
        name: shipping?.name,
        address: {
            line1: shipping?.address?.line1 || null,
            city: shipping?.address?.city || null,
            country: shipping?.address?.country || null,
            postal_code: shipping?.address?.postal_code || null,

        }
     }
  }

        // Send the order to Printful
      const provider = 'printful' as const; // Applied const assertion here


        console.log("Sending order to", provider, orderData);
      await createOrder(orderData, provider);

      return new NextResponse(null, { status: 200 });

    } catch (error: unknown) {
         const stripeError = error as StripeError;
        handleApiError(stripeError, 'Error processing order in webhook');
        return new NextResponse(`Webhook Error: ${stripeError.message}`, { status: 500 });
    }
  }

  return new NextResponse(null, { status: 200 });
}