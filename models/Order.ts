import mongoose, { Schema, Document } from 'mongoose';

// Define OrderItem schema
const OrderItemSchema = new Schema({
  product_id: { type: Number, required: true },
  variant_id: { type: Number, required: true },
  quantity: { type: Number, required: true },
  price: { type: String, required: true },
  name: { type: String, required: true },
});

// Define status history entry schema
const StatusHistoryEntrySchema = new Schema({
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    required: true 
  },
  timestamp: { type: Date, default: Date.now, required: true }
});

// Define ShippingAddress schema
const ShippingAddressSchema = new Schema({
  name: { type: String },
  address: {
    line1: { type: String },
    city: { type: String },
    country: { type: String },
    postal_code: { type: String }
  }
});

// Define Order schema - Update statusHistory to have default value
const OrderSchema = new Schema({
  orderId: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  provider: { 
    type: String, 
    required: true, 
    enum: ['shopify', 'printful']
  },
  items: [OrderItemSchema],
  shippingAddress: { type: ShippingAddressSchema, required: true },
  status: { 
    type: String, 
    required: true, 
    default: 'pending',
    enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled']
  },
  // Add default empty array for statusHistory
  statusHistory: {
    type: [StatusHistoryEntrySchema],
    default: [] // Set default empty array here instead of in pre-save hook
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
  shopifyId: { type: String },
  printfulId: { type: String },
});

// Simplify the pre-save middleware to avoid manual array initialization
OrderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    // Just push to the array - no need to check or initialize since it has a default
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
    });
  }
  next();
});

// Create model
const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);

export default Order;