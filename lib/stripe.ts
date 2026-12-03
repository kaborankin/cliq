import Stripe from "stripe";

// Keep route imports safe during builds without payment credentials.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy", {
  apiVersion: "2024-12-18.acacia",
  typescript: true,
});
