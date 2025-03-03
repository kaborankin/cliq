// models/review.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface ReviewDocument extends Document {
    productId: number;
    rating: number;
    text: string;
    email: string;
    images: string[];
    createdAt: Date;  // added createdAt
    updatedAt: Date;  // added updatedAt
}

const ReviewSchema = new Schema({
  productId: { type: Number, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, required: true },
  images: [{ type: String }],
}, {timestamps: true});

export default mongoose.models.Review || mongoose.model<ReviewDocument>('Review', ReviewSchema);