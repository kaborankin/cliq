import { NextRequest, NextResponse } from 'next/server';

/**
 * Simple endpoint to check environment configuration
 */
export async function GET(req: NextRequest) {
  // Only allow in development or with admin key
  const isAuthorized = 
    process.env.NODE_ENV === 'development' || 
    req.headers.get('authorization') === `Bearer ${process.env.ADMIN_API_SECRET}`;
  
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Return critical configuration values
  return NextResponse.json({
    success: true,
    config: {
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'Not configured',
      nodeEnv: process.env.NODE_ENV,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ? '✓ Configured' : '✗ Missing',
      emailServer: process.env.EMAIL_SERVER_HOST || 'Not configured',
      emailConfigured: Boolean(process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD),
      printfulApiKey: process.env.PRINTFUL_API_KEY ? '✓ Configured' : '✗ Missing',
      shopifyApiToken: process.env.SHOPIFY_ADMIN_API_TOKEN ? '✓ Configured' : '✗ Missing',
      shopifyDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || 'Not configured',
      vercelUrl: process.env.VERCEL_URL || 'Not available (local development)',
      expectedWebhookUrl: `${process.env.NEXT_PUBLIC_APP_URL || ''}/api/webhooks/stripe`
    }
  });
}
