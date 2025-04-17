import { NextRequest, NextResponse } from "next/server";

/**
 * Health check endpoint to verify the webhook URL is correctly configured
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(req: NextRequest) {
  return NextResponse.json({
    status: "healthy",
    message: "Stripe webhook endpoint is correctly configured",
    info: "If you're seeing this response, it means your webhook URL is accessible"
  });
}
