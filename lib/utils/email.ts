import nodemailer from 'nodemailer';

interface EmailParams {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

interface OrderItem {
  name: string;
  price: string | number;
  quantity: number;
}

interface ShippingAddress {
  name: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    postal_code: string;
    country: string;
  };
}

interface OrderConfirmationParams {
  email: string;
  orderNumber: string;
  orderDetails: {
    items: OrderItem[];
    total: number;
    shippingAddress?: ShippingAddress;
    date: Date;
  };
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Create a reusable transporter object using SMTP transport
function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_SERVER_PORT) || 587,
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });
}

/**
 * Send an email using the configured email provider
 */
export async function sendEmail({ to, subject, text, html }: EmailParams): Promise<boolean> {
  try {
    if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) return false;

    const transporter = getTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Primedep Shop" <noreply@primedep.com>',
      to,
      subject,
      text,
      html,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch {
    return false;
  }
}

/**
 * Send an order confirmation email to the customer
 */
export async function sendOrderConfirmationEmail({
  email,
  orderNumber,
  orderDetails,
}: OrderConfirmationParams): Promise<boolean> {
  // Format the date
  const formattedDate = orderDetails.date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Format address if available
  const shippingAddress = orderDetails.shippingAddress
    ? `${orderDetails.shippingAddress.name}
       ${orderDetails.shippingAddress.address.line1}
       ${orderDetails.shippingAddress.address.line2 ? orderDetails.shippingAddress.address.line2 : ''}
       ${orderDetails.shippingAddress.address.city}, ${orderDetails.shippingAddress.address.postal_code}
       ${orderDetails.shippingAddress.address.country}`
    : 'No shipping address provided';

  // Create text email
  const text = `
    Order Confirmation #${orderNumber}

    Thank you for your order! 
    
    Order Date: ${formattedDate}
    
    Your Items:
    ${orderDetails.items
      .map(
        (item) =>
          `${item.name} - Qty: ${item.quantity} - £${parseFloat(item.price.toString()).toFixed(2)}`
      )
      .join('\n')}
    
    Order Total: £${orderDetails.total.toFixed(2)}
    
    Shipping Address:
    ${shippingAddress}
    
    Your order will be processed and shipped soon. We'll send you shipping updates separately.
    
    Thank you for shopping with Primedep!
  `;

  // Create HTML email
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
        .header { background-color: #f8f9fa; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .order-number { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .item { margin-bottom: 10px; }
        .total { font-weight: bold; margin-top: 15px; margin-bottom: 15px; }
        .address { margin-top: 20px; }
        .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Order Confirmation</h1>
      </div>
      
      <div class="content">
        <p>Thank you for your order!</p>
        
        <div class="order-number">Order #${escapeHtml(orderNumber)}</div>
        <p>Order Date: ${formattedDate}</p>
        
        <h2>Your Items</h2>
        ${orderDetails.items
          .map(
            (item) => `
            <div class="item">
              <strong>${escapeHtml(item.name)}</strong><br>
              Quantity: ${item.quantity}<br>
              Price: £${parseFloat(item.price.toString()).toFixed(2)}
            </div>
          `
          )
          .join('')}
        
        <div class="total">Order Total: £${orderDetails.total.toFixed(2)}</div>
        
        <div class="address">
          <h2>Shipping Address</h2>
          <p>${escapeHtml(shippingAddress).replace(/\n/g, '<br>')}</p>
        </div>
        
        <p>Your order will be processed and shipped soon. We'll send you shipping updates separately.</p>
      </div>
      
      <div class="footer">
        <p>Thank you for shopping with Primedep!</p>
        <p>If you have any questions, please contact our customer support.</p>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    to: email,
    subject: `Primedep Order Confirmation #${orderNumber}`,
    text,
    html,
  });
}
