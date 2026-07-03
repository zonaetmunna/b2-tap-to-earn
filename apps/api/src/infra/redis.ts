import { Redis } from 'ioredis';
import { env } from '../config/env.js';

/** Redis client (leaderboard + rate-limit). Null when REDIS_URL is unset,
 *  so the app can run without Redis during early development. */
export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 2 })
  : null;

export async function connectRedis(): Promise<void> {
  if (!redis) {
    console.log(
      'ℹ️  REDIS_URL not set — leaderboard runs on MongoDB, rate-limit in-memory (fine for a single instance)',
    );
    return;
  }
  try {
    await redis.connect();
    console.log('✅ Redis connected');
  } catch (err) {
    console.warn('⚠️  Redis not connected:', (err as Error).message);
  }
}
