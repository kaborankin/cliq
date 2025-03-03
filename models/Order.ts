
import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
  email: { type: String, required: true },
  items: { type: Array, required: true },
  orderId: { type: String, required: true },
  status: { type: String, default: "pending" },
  createdAt: { type: Date, default: Date.now }
});

// Prevent model overwrite if already defined
export default mongoose.models.Order || mongoose.model("Order", OrderSchema);