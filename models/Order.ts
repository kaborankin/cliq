import mongoose from "mongoose";

// Define the schema for order items
const OrderItemSchema = new mongoose.Schema({
  product_id: { 
    type: mongoose.Schema.Types.Mixed,  // Can be String or Number
    required: true 
  },
  variant_id: { 
    type: mongoose.Schema.Types.Mixed,  // Can be String or Number
    required: true 
  },
  // Add these fields to store platform-specific IDs
  external_variant_id: String,
  printful_id: String,
  quantity: { 
    type: Number, 
    required: true 
  },
  price: { 
    type: mongoose.Schema.Types.Mixed,  // Can be String or Number
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  // Add fulfillment provider field
  fulfillment_provider: { 
    type: String,
    enum: ['shopify', 'printful', 'manual'],
    default: 'printful'
  }
}, { _id: false });

// Define the schema for address
const AddressSchema = new mongoose.Schema({
  line1: String,
  line2: String,
  city: String,
  postal_code: String,
  country: String
}, { _id: false });

// Define the schema for shipping address
const ShippingAddressSchema = new mongoose.Schema({
  name: String,
  address: AddressSchema
}, { _id: false });

// Define the main Order schema
const OrderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  orderNumber: String,
  shopifyOrderId: String,
  shopifyOrderNumber: String,
  printfulOrderId: String,
  printfulStatus: String,
  stripeSessionId: String,
  checkoutAmount: Number,
  shopifySyncStartedAt: Date,
  shopifySyncState: { type: String, enum: ["processing", "synced", "rejected", "uncertain"] },
  email: {
    type: String,
    required: true
  },
  status: {
    type: String,
    // Fix: Add 'paid' as a valid enum value
    enum: ['pending', 'processing', 'completed', 'cancelled', 'refunded', 'paid'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  provider: {
    type: String,
    enum: ['shopify', 'printful', 'manual'],
    default: 'shopify'
  },
  items: [OrderItemSchema],
  shippingAddress: ShippingAddressSchema,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// Create and export the Order model
export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
