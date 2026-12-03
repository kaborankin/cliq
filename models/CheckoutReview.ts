import mongoose from "mongoose";

const CheckoutReviewSchema = new mongoose.Schema({
  _id: String, // Verified Stripe Checkout session ID
  orderId: String,
  amount: Number,
  currency: String,
  reason: {
    type: String,
    enum: ["unmatched_order", "legacy_quote", "quote_mismatch", "missing_shipping"],
    required: true,
  },
  resolvedAt: Date,
}, { timestamps: true });

export default mongoose.models.CheckoutReview || mongoose.model("CheckoutReview", CheckoutReviewSchema);
