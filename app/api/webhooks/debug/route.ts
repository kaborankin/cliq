import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const LOG_DIR = path.join(os.tmpdir(), 'webhook-logs');

export async function POST(req: NextRequest) {
  try {
    // Ensure log directory exists
    await fs.mkdir(LOG_DIR, { recursive: true });
    
    const body = await req.text();
    const headers = Object.fromEntries(req.headers.entries());
    
    // Create a timestamped log file with detailed info
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const logPath = path.join(LOG_DIR, `webhook-debug-${timestamp}.json`);
    
    // Log detailed information
    const debugInfo = {
      timestamp: new Date().toISOString(),
      requestUrl: req.url,
      method: req.method,
      headers,
      body: body.length > 0 ? JSON.parse(body) : null,
      bodySize: body.length,
      environment: {
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
        EMAIL_SERVER_HOST: process.env.EMAIL_SERVER_HOST ? "CONFIGURED" : "MISSING",
        EMAIL_SERVER_PORT: process.env.EMAIL_SERVER_PORT ? "CONFIGURED" : "MISSING",
        EMAIL_SERVER_USER: process.env.EMAIL_SERVER_USER ? "CONFIGURED" : "MISSING",
        EMAIL_SERVER_PASSWORD: process.env.EMAIL_SERVER_PASSWORD ? "CONFIGURED" : "MISSING",
        STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET ? "CONFIGURED" : "MISSING",
        PRINTFUL_API_KEY: process.env.PRINTFUL_API_KEY ? "CONFIGURED" : "MISSING",
        SHOPIFY_ADMIN_API_TOKEN: process.env.SHOPIFY_ADMIN_API_TOKEN ? "CONFIGURED" : "MISSING",
        NODE_ENV: process.env.NODE_ENV || "development"
      }
    };
    
    console.log('📝 Webhook Debug Info:', JSON.stringify(debugInfo, null, 2));
    
    // Write to file
    await fs.writeFile(logPath, JSON.stringify(debugInfo, null, 2));
    
    return NextResponse.json({
      success: true,
      message: "Webhook debug info captured",
      logPath,
      note: "Check server logs for full debug information"
    });
  } catch (error) {
    console.error("Error in webhook debug handler:", error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
