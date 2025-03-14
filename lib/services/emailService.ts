import nodemailer from 'nodemailer';

// Email configuration
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || '587');
const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_PASS = process.env.EMAIL_PASS || '';
const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@primedep.com';

interface OrderItem {
  name: string;
  quantity: number;
  price: string;
}

interface OrderDetails {
  items: OrderItem[];
  total: string;
  shipping: string;
}

// Define a more specific type for order details used in admin notifications
interface AdminOrderDetails {
  id?: string;
  customer?: string;
  total?: string;
  printfulItems?: number;
  shopifyItems?: number;
  [key: string]: string | number | undefined;
}

interface OrderConfirmationEmailParams {
  email: string;
  orderId: string;
  orderDetails: OrderDetails;
}

interface AdminNotificationEmailParams {
  subject: string;
  message: string;
  email: string;
  orderDetails?: AdminOrderDetails;
}

// Create a transporter
const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: EMAIL_PORT === 465, // true for 465, false for other ports
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

/**
 * Send order confirmation email to the customer
 */
export async function sendOrderConfirmationEmail({ email, orderId, orderDetails }: OrderConfirmationEmailParams): Promise<void> {
  try {
    // Generate items HTML
    const itemsHtml = orderDetails.items.map(item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${item.price}</td>
      </tr>
    `).join('');

    await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: `Order Confirmation #${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #000; color: white; padding: 20px; text-align: center;">
            <h1>Thank you for your order!</h1>
          </div>
          <div style="padding: 20px;">
            <p>Dear Customer,</p>
            <p>We're happy to confirm that we've received your order. Here are the details:</p>
            
            <h2>Order #${orderId}</h2>
            
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f8f8f8;">
                  <th style="padding: 10px; text-align: left;">Product</th>
                  <th style="padding: 10px; text-align: center;">Quantity</th>
                  <th style="padding: 10px; text-align: right;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Total:</td>
                  <td style="padding: 10px; text-align: right; font-weight: bold;">${orderDetails.total}</td>
                </tr>
              </tfoot>
            </table>
            
            <h3>Shipping Address:</h3>
            <p>${orderDetails.shipping}</p>
            
            <p>We'll send you another email once your order has been shipped.</p>
            <p>If you have any questions, please contact our customer service at support@primedep.com</p>
            
            <p>Thank you for shopping with us!</p>
            <p>The Primedep Team</p>
          </div>
          <div style="background-color: #f8f8f8; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Primedep. All rights reserved.</p>
          </div>
        </div>
      `,
    });
    
    console.log(`Order confirmation email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
  }
}

/**
 * Send notification email to admin
 */
export async function sendAdminNotificationEmail({ subject, message, email, orderDetails }: AdminNotificationEmailParams): Promise<void> {
  try {
    let orderDetailsHtml = '';
    
    if (orderDetails) {
      orderDetailsHtml = `
        <h3>Order Details:</h3>
        <ul>
          ${Object.entries(orderDetails).map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`).join('')}
        </ul>
      `;
    }
    
    await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: `[Primedep] ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f8f8; padding: 20px;">
            <h2>${subject}</h2>
            <p>${message}</p>
            ${orderDetailsHtml}
            <p>Timestamp: ${new Date().toISOString()}</p>
          </div>
        </div>
      `,
    });
    
    console.log(`Admin notification email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send admin notification email:', error);
  }
}
