import Stripe from "stripe";

// Ensure environment variables are loaded correctly
const secretKey = process.env.STRIPE_SECRET_KEY;
const apiVersion = "2024-12-18.acacia"; // Use your desired API version

if (!secretKey) {
  if (process.env.NODE_ENV === 'production') {
    console.error("❌ Stripe secret key is not set in production environment.");
    // Optionally throw an error in production to prevent startup without config
    // throw new Error("Stripe secret key is not configured.");
  } else {
    console.warn("⚠️ Stripe secret key is not set. Using a dummy key for development/testing.");
    // Provide a dummy key for non-production environments if needed, or handle appropriately
  }
}

// Initialize Stripe with error handling for missing key
export const stripe = new Stripe(secretKey || 'sk_test_dummy', { // Use dummy key if secretKey is null/undefined
  apiVersion: apiVersion,
  typescript: true,
  // Add any default options needed
});

console.log(`Stripe client initialized with API version ${apiVersion}.`);

// Optional: Add a health check function
export const checkStripeConnection = async () => {
  try {
    await stripe.customers.list({ limit: 1 });
    console.log("✅ Stripe connection successful.");
    return true;
  } catch (error) {
    console.error("❌ Stripe connection failed:", error instanceof Error ? error.message : error);
    return false;
  }
};
