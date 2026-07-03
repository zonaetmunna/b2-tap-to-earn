import mongoose from 'mongoose';
import { env } from '../config/env.js';

/** Connect to MongoDB. In this scaffold a failure is non-fatal so the server
 *  still boots without a local Mongo — Phase 1 will make it required. */
export async function connectDb(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.warn('⚠️  MongoDB not connected:', (err as Error).message);
  }
}
