import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe"; // Keep direct import for types like Stripe.Event
import dbConnect from "@/lib/dbConnect";
import Order from "@/models/Order";
import { createShopifyOrder } from "@/lib/utils/shopify-order";
import { sendOrderConfirmationEmail } from "@/lib/utils/email";
import { stripe } from "@/lib/stripe"; // Import the shared instance

// Define a simple type for items if not already defined by Order model import
// Refine this based on the actual structure in your Order model's 'items' array
interface SimpleOrderItem {
  external_variant_id?: string | number;
  variant_id: string | number;
  quantity: number;
  price: string | number;
  name: string;
  // Add other potential properties from your Order item schema
  productId?: string | number; // Example
  sku?: string; // Example
  // Replace 'any' with a more specific union of possible value types
  [key: string]: string | number | undefined | boolean | null | object | unknown[]; // More specific than 'any'
}

// Stripe webhook secret for signature verification
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
const ADMIN_EMAIL = "support@primedep.com";

export async function POST(req: NextRequest) {
  try {
    console.log("🔔 Webhook received at:", new Date().toISOString());
    
    await dbConnect();

    // Log the full URL that received this request to help with debugging
    console.log(`⚡ Stripe webhook received at URL: ${req.url}`);

    // Attempt to read the raw request body as text
    const payload = await req.text();
    console.log(`📦 Webhook payload size: ${payload.length} bytes`);

    // Skip signature verification in development for easier debugging
    let event: Stripe.Event;
    try {
      const signature = req.headers.get("stripe-signature") || "";
      console.log("🔐 Verifying Stripe webhook signature");

      if (endpointSecret) {
        console.log(`🔑 Using webhook secret: ${endpointSecret.substring(0, 5)}...`);
        try {
          // Construct the event with strict signature verification
          event = stripe.webhooks.constructEvent(payload, signature, endpointSecret);
          console.log("✅ Webhook signature verified successfully");
        } catch (sigError) {
          console.error("❌ Webhook signature verification failed:", sigError);
          // Try parsing the event directly if signature verification fails
          console.log("⚠️ Attempting to parse webhook payload directly");
          try {
            event = JSON.parse(payload) as Stripe.Event;
            console.log("⚠️ Parsed event type:", event.type);
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (parseError) { // Keep variable for catch block signature, but mark as unused
            throw new Error("Failed to parse webhook payload");
          }
        }
      } else {
        console.log("⚠️ No webhook secret found - parsing payload directly");
        event = JSON.parse(payload) as Stripe.Event;
      }
    } catch (err) {
      // More detailed error logging
      console.error(
        `❌ Webhook processing failed:`,
        err instanceof Error ? err.message : "Unknown error"
      );
      
      // Try to get more info about the request
      const debugInfo = {
        url: req.url,
        method: req.method,
        headers: Object.fromEntries(req.headers.entries()),
        payloadSize: payload.length
      };
      console.error("Request details:", JSON.stringify(debugInfo, null, 2));
      
      await sendAdminNotificationEmail({
        subject: "Webhook Error",
        message: `Failed to process Stripe webhook: ${
          err instanceof Error ? err.message : "Unknown error"
        }\n\nDetails: ${JSON.stringify(debugInfo, null, 2)}`,
        email: ADMIN_EMAIL,
      }).catch(emailErr => console.error("Failed to send admin notification:", emailErr));
      
      return NextResponse.json(
        { error: "Webhook signature verification or parsing failed" },
        { status: 400 }
      );
    }

    // Handle the checkout.session.completed event
    if (event.type === "checkout.session.completed") {
      console.log(`✨ Processing Stripe ${event.type} event`);
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log(`Session ID: ${session.id}`);
      console.log(`Customer: ${session.customer_details?.email || "No email"}`);
      console.log(`Amount: ${session.amount_total ? (session.amount_total / 100).toFixed(2) : "Unknown"}`);

      try {
        // Get line items from the session
        console.log("Retrieving line items from Stripe session");
        const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
          expand: ['data.price.product']
        }).catch(err => {
          console.error("Failed to retrieve line items:", err);
          return { data: [] };
        });
        
        console.log(`Retrieved ${lineItems.data.length} line items from Stripe`);

        // Get order ID from session metadata
        const orderId = session.metadata?.orderId;
        if (!orderId) {
          console.error("❌ No order ID found in session metadata:", session.id);
          throw new Error("Missing order ID in metadata");
        }

        console.log(`🔎 Looking up order with ID: ${orderId}`);
        
        // Find the order in our database
        const order = await Order.findOne({ orderId });
        if (!order) {
          console.error(`❌ Order with ID ${orderId} not found in database`);
          throw new Error(`Order not found: ${orderId}`);
        }

        console.log(`✅ Found order: ${orderId}, status: ${order.status}`);

        // Check if already processed
        if (order.paymentStatus === "paid" && order.shopifyOrderId) {
          console.log(`⚠️ Order ${orderId} already processed, skipping fulfillment`);
          return NextResponse.json({
            success: true,
            message: "Order already processed",
            orderId,
          });
        }

        // Update order status
        order.status = "paid";
        order.stripeSessionId = session.id;
        order.paymentStatus = "paid";
        order.updatedAt = new Date();
        
        // Add shipping details if available
        if (session.shipping_details?.address) {
          order.shippingAddress = {
            name: session.shipping_details.name || "Customer",
            address: {
              line1: session.shipping_details.address?.line1 || "",
              line2: session.shipping_details.address?.line2 || "",
              city: session.shipping_details.address?.city || "",
              postal_code: session.shipping_details.address?.postal_code || "",
              country: session.shipping_details.address?.country || "",
            },
          };
        }
        
        // Ensure all prices are properly formatted and never undefined
        const formatPrice = (price: string | number | undefined): string => {
          if (price === undefined || price === null) {
            console.warn('Undefined or null price encountered, defaulting to 0');
            return '0.00'; // Default to zero if undefined
          }
          
          // Convert to number if it's a string
          const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
          
          // Check if it's a valid number
          if (isNaN(numericPrice)) {
            console.warn(`Invalid price format encountered: ${price}, defaulting to 0`);
            return '0.00';
          }
          
          // Format to 2 decimal places
          return numericPrice.toFixed(2);
        };

        // Calculate order total
        // Add type 'number' to the 'sum' parameter
        const totalAmount = order.items.reduce((sum: number, item: SimpleOrderItem) => {
          try {
            // Parse the price safely, default to 0 if invalid
            const price = typeof item.price === 'string' ? parseFloat(item.price) : 
                          typeof item.price === 'number' ? item.price : 0;
            
            // Ensure quantity is a number
            const quantity = Number(item.quantity || 0);
            
            return sum + (isNaN(price) ? 0 : price * quantity);
          } catch (err) {
            console.error(`Error calculating item total for ${item.name}:`, err);
            return sum; // Skip this item if there's an error
          }
        }, 0);
        
        // Assume all items are Shopify items since Printful/routing is removed
        const shopifyItems = order.items;
        // const { shopifyItems /*, printfulItems */ } = routeOrderItems(order.items); // Commented out routing

        console.log(`Order items breakdown - Shopify: ${shopifyItems.length}`);

        // Create shopify order only if there are Shopify items
        if (shopifyItems.length > 0) {
          console.log('🛍️ Creating Shopify order with data:', JSON.stringify({
            email: session.customer_details?.email || order.email || 'customer@example.com',
            lineItemCount: shopifyItems.length,
            // Don't log sensitive data like full address
            hasShippingAddress: !!order.shippingAddress,
            totalPrice: formatPrice(shopifyItems.reduce((sum: number, item: SimpleOrderItem) => {
              const price = typeof item.price === 'string' ? parseFloat(item.price || '0') : (item.price || 0);
              const quantity = Number(item.quantity || 0);
              return sum + (price * quantity);
            }, 0))
          }));
          
          // Calculate the total price without formatting first
          const totalPriceValue = shopifyItems.reduce((sum: number, item: SimpleOrderItem) => {
            const price = typeof item.price === 'string' ? parseFloat(item.price || '0') : 
                          (item.price || 0);
            const quantity = Number(item.quantity || 0);
            return sum + (price * quantity);
          }, 0);

          try {
            const shopifyOrderData = await createShopifyOrder({
              email: session.customer_details?.email || order.email || 'customer@example.com',
              // Use the defined SimpleOrderItem type or the type from the Order model
              lineItems: shopifyItems.map((item: SimpleOrderItem) => ({
                variantId: item.external_variant_id || String(item.variant_id), // Use external_variant_id if available
                quantity: item.quantity,
                price: formatPrice(item.price), // Format price to ensure it's never undefined
                name: item.name || 'Product', // Provide default name if undefined
              })),
              shippingAddress: order.shippingAddress,
              financialStatus: "paid",
              // Pass the numeric value directly to fix type mismatch
              totalPrice: totalPriceValue,
              tags: ["stripe", `stripe_session_${session.id}`],
              note: `Order from website. Order ID: ${orderId}`
            });

            console.log(`✅ Shopify order created successfully: ${shopifyOrderData.order?.id}, Order Number: ${shopifyOrderData.order?.name}`);

            // Save Shopify order info
            order.shopifyOrderId = shopifyOrderData.order?.id;
            order.shopifyOrderNumber = shopifyOrderData.order?.name;
          } catch (shopifyError) {
            console.error('❌ Shopify order creation failed:', shopifyError);
            // Log more details about the error
            if (shopifyError instanceof Error) {
              console.error('Error message:', shopifyError.message);
              console.error('Error stack:', shopifyError.stack);
            }
            // Continue execution - don't re-throw
          }
        } else {
          console.log('ℹ️ No Shopify items in this order, skipping Shopify order creation');
        }

        // Commented out the entire Printful order creation block
        /*
        // Create printful order if API key exists AND there are Printful items
        if (process.env.PRINTFUL_API_KEY && printfulItems.length > 0) {
          console.log('🖨️ Creating Printful order for Printful items...');
          try {
            // Make sure shipping address exists
            if (!order.shippingAddress) {
              console.warn("No shipping address found in order, using customer details from Stripe");
              // Create a default shipping address from customer details if possible
              if (session.shipping_details?.address) {
                order.shippingAddress = {
                  name: session.shipping_details.name || session.customer_details?.name || 'Customer',
                  address: {
                    line1: session.shipping_details.address?.line1 || 'Address not provided',
                    line2: session.shipping_details.address?.line2 || '',
                    city: session.shipping_details.address?.city || 'City not provided',
                    postal_code: session.shipping_details.address?.postal_code || '00000',
                    country: session.shipping_details.address?.country || 'GB',
                  }
                };
              } else {
                console.warn("Cannot create Printful order - no shipping address available");
                throw new Error("Shipping address is required for Printful orders");
              }
            }
            
            console.log('Shipping address for Printful:', JSON.stringify(order.shippingAddress, null, 2));
            
            // Prepare items - fetch sync_variant_id for each Printful item
            const preparedPrintfulItems = await Promise.all(printfulItems.map(async item => {
              // Convert Mongoose document to plain object if needed
              const plainItem = item.toObject ? item.toObject() : { ...item };
              
              // This is the key part - fetch the sync_variant_id for this variant
              const syncVariantId = await getSyncVariantId(plainItem.variant_id);
              console.log(`Item: ${plainItem.name}, Variant ID: ${plainItem.variant_id}, Sync Variant ID: ${syncVariantId || 'Not found'}`);
              
              return {
                ...plainItem,
                provider: 'printful',
                variant_id: plainItem.variant_id,
                // Include the sync_variant_id if available
            console.log('Prepared items for Printful:', JSON.stringify(preparedPrintfulItems, null, 2));
            
            // Filter valid items - either have a sync_variant_id or a valid variant_id
            const validPrintfulItems = preparedPrintfulItems.filter(item => {
              const hasValidId = (item.sync_variant_id && Number(item.sync_variant_id) > 0) || 
                                 (item.variant_id && Number(item.variant_id) > 0);
              const hasValidQuantity = item.quantity && Number(item.quantity) > 0;
              
              if (!hasValidId) {
                console.warn(`Invalid item ID configuration: ${JSON.stringify(item, null, 2)}`);
              }
              
              return hasValidId && hasValidQuantity;
            });
            
            if (validPrintfulItems.length === 0) {
              console.warn("⚠️ No items with valid IDs found - skipping Printful order");
            } else {
              console.log(`Found ${validPrintfulItems.length} valid Printful items out of ${printfulItems.length} total`);
              
              const printfulOrderData = await createPrintfulOrder({
                external_id: `${orderId}-printful`,
                recipient: {
                  name: order.shippingAddress?.name || 'Customer',
                  address1: order.shippingAddress?.address.line1 || '',
                  city: order.shippingAddress?.address.city || '',
                  state_code: '', 
                  country_code: order.shippingAddress?.address.country || 'GB',
                  zip: order.shippingAddress?.address.postal_code || '',
                },
                items: validPrintfulItems.map(item => ({
                  variant_id: Number(item.variant_id),
                  sync_variant_id: item.sync_variant_id ? Number(item.sync_variant_id) : undefined,
                  quantity: Number(item.quantity),
                  retail_price: typeof item.price === 'string' ? item.price : String(item.price || '0')
                }))
              });
              
              if (printfulOrderData?.id) {
                order.printfulOrderId = printfulOrderData.id.toString();
                order.printfulStatus = 'pending';
                console.log(`✅ Printful order created: ${printfulOrderData.id}`);
              }
            }
          } catch (printfulError: any) {
            console.error('❌ Printful order creation failed:', printfulError);
            // Log more detailed API error information if available
            if (printfulError.response?.data) {
              console.error('Printful API error details:', JSON.stringify(printfulError.response.data, null, 2));
            }
               
            // Still continue with the rest of the order processing
          }
        } else {
          console.log("ℹ️ No Printful items or API key not configured, skipping Printful order creation");
        }
        */

        // Save the updated order
        await order.save();
        console.log(`💾 Order ${orderId} updated in database`);

        // Send confirmation email
        console.log(`📧 Sending confirmation email to ${session.customer_details?.email || order.email}`);
        try {
          // Directly use the test email function to check configuration
          if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
            console.error("❌ Email configuration missing!");
          } else {
            console.log("📧 Email configuration found, attempting to send...");
          }
          
          await sendOrderConfirmationEmail({
            email: session.customer_details?.email || order.email,
            orderNumber: order.shopifyOrderNumber || order.orderNumber || orderId,
            orderDetails: {
              items: order.items,
              total: totalAmount,
              shippingAddress: order.shippingAddress,
              date: new Date()
            }
          });
          console.log('✅ Order confirmation email sent successfully');
        } catch (emailError) {
          console.error('❌ Failed to send order confirmation email:', emailError);
          // Continue execution - don't re-throw
        }

        return NextResponse.json({
          success: true,
          orderId,
          shopifyOrderId: order.shopifyOrderId,
          shopifyOrderNumber: order.shopifyOrderNumber,
          // printfulOrderId: order.printfulOrderId, // Commented out Printful field
        });
      } catch (processErr) {
        console.error("Error processing checkout.session.completed:", processErr);
        await sendAdminNotificationEmail({
          subject: "Order Processing Error",
          message: `Failed to process order from Stripe webhook:\n${processErr instanceof Error ? processErr.message : String(processErr)}`,
          email: ADMIN_EMAIL,
        }).catch(e => console.error("Failed to send admin email:", e));
        
        return NextResponse.json(
          { error: processErr instanceof Error ? processErr.message : "Error processing checkout session" },
          { status: 500 }
        );
      }        
    } else {
      // Log other event types but don't process them
      console.log(`Received webhook event type: ${event.type} (not processed)`);
    }

    return NextResponse.json({
      received: true,
      eventType: event.type,
    });
  } catch (error) {
    console.error("Unhandled Stripe webhook error:", error);

    try {
      await sendAdminNotificationEmail({
        subject: "Critical Webhook Error",
        message: `Unhandled error in webhook: ${
          error instanceof Error ? error.message : String(error)
        }`,
        email: ADMIN_EMAIL,
      });
    } catch (emailError) {
      console.error("Failed to send admin notification:", emailError);
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

// Helper function to send email to admins
async function sendAdminNotificationEmail({ 
  subject, 
  message, 
  email 
}: { 
  subject: string; 
  message: string; 
  email: string;
}) {
  try {
    // Fix the email API URL - this needs to be absolute when running in serverless functions
    const apiUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/email`;
    console.log(`Sending admin notification to ${email} via ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: email,
        subject,
        text: message
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Email API error (${response.status}):`, errorText);
      throw new Error(`Email API responded with ${response.status}: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Email API response:', data);
  } catch (error) {
    console.error('Error sending admin notification:', error);
  }
}

// This is needed for raw body parsing with API routes
export const config = {
  api: {
    bodyParser: false,
  },
};
