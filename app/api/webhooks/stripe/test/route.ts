import { NextRequest, NextResponse } from "next/server";

/**
 * Test endpoint for Stripe webhook URL verification
 * This can be used to confirm the URL is accessible before setting up in Stripe Dashboard
 */
export async function GET(req: NextRequest) {
  return NextResponse.json({
    status: "ok",
    message: "Stripe webhook test endpoint is working",
    timestamp: new Date().toISOString(),
    url: req.url,
    headers: Object.fromEntries(req.headers),
  });
}

/**
 * Handle POST requests to simulate webhook behavior
 */
export async function POST(req: NextRequest) {
  try {
    // Get request body
    const body = await req.text();
    
    console.log("🧪 TEST STRIPE WEBHOOK RECEIVED (POST)");
    console.log(`Headers: ${JSON.stringify(Object.fromEntries(req.headers))}`);
    console.log(`Request URL: ${req.url}`);
    console.log(`Body length: ${body.length} bytes`);
    
    if (body.length > 0) {
      // Log first 100 characters of the body for inspection
      console.log(`Body preview: ${body.substring(0, 100)}...`);
      
      try {
        // Try to parse JSON body
        const jsonBody = JSON.parse(body);
        console.log("Parsed body event type:", jsonBody.type || "unknown event type");
      } catch {
        console.log("Body is not valid JSON");
      }
    }
    
    return NextResponse.json({
      success: true,
      message: "Stripe webhook test endpoint received POST",
      timestamp: new Date().toISOString(),
      method: "POST",
      bodyLength: body.length
    });
  } catch (error) {
    console.error("Error in test webhook handler:", error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
