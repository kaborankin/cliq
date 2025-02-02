// mongodb.ts
import { MongoClient } from 'mongodb';

if (!process.env.DATABASE_URL) {
  throw new Error('Please add your Mongo URI to .env.local');
}

const uri = process.env.DATABASE_URL;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient> | null = null; // Make clientPromise nullable initially

const connectDb = async (): Promise<MongoClient> => { // Define connectDb as an async function
  if (clientPromise) {
    return clientPromise; // Return existing promise if available
  }

  if (process.env.NODE_ENV === 'development') {
    const globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>
    }

    if (!globalWithMongo._mongoClientPromise) {
      client = new MongoClient(uri, options);
      globalWithMongo._mongoClientPromise = client.connect();
    }
    clientPromise = globalWithMongo._mongoClientPromise;
  } else {
    client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }
  
  return clientPromise; // Return the Promise from connectDb function
};

export default connectDb; // Export the connectDb FUNCTION, not clientPromise