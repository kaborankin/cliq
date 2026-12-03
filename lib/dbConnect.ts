import mongoose from "mongoose";

const MONGO_URI = process.env.MONGODB_URI;

// Add a type for the mongoose cache
interface MongooseCache {
  conn: mongoose.Connection | null;
  promise: Promise<mongoose.Mongoose> | null;
}

/* eslint-disable no-var */
declare global {
  // Use the defined type instead of any
  var mongoose: MongooseCache | undefined;
}
/* eslint-enable no-var */

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export default async function dbConnect() {
  if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
  }
  if (cached.conn) return cached.conn;
  if (!MONGO_URI) throw new Error("MONGODB_URI is not configured");
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URI);
  }
  const pending = cached.promise;
  try {
    await pending;
  } catch (error) {
    if (cached.promise === pending) cached.promise = null;
    throw error;
  }
  cached.conn = mongoose.connection; // Use mongoose.connection instead of the returned Mongoose instance
  return cached.conn;
}
