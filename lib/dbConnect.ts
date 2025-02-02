import mongoose from "mongoose";

const MONGO_URI = process.env.MONGODB_URI;

if (!MONGO_URI) throw new Error("MONGO_URI is not defined");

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
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URI!).then(m => m); // Removed unsupported options
  }
  await cached.promise;
  cached.conn = mongoose.connection; // Use mongoose.connection instead of the returned Mongoose instance
  return cached.conn;
}
