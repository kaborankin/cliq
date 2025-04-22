import { Redis } from '@upstash/redis';
import crypto from 'crypto';

// Initialize Redis client with connection check
let redis: Redis | null = null;
let redisConnectionError = false;

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });

    // Test the connection immediately after initialization
    redis.ping().catch(err => {
      console.error('Redis connection test failed:', err);
      redisConnectionError = true;
      redis = null; // Ensure redis is nullified if the connection fails
    });
  } else {
    console.warn('Redis connection info missing. Cache will be disabled.');
    redisConnectionError = true;
  }
} catch (error) {
  console.error('Failed to initialize Redis client:', error);
  redisConnectionError = true;
}

// Cache TTL in seconds (24 hours)
const CACHE_TTL = 60 * 60 * 24;

// In-memory fallback cache
const memoryCache = new Map<string, { value: string; expiry: number }>();

/**
 * Normalize a question to create a consistent cache key
 * This helps match similar questions
 */
export const normalizeQuestion = (question: string): string => {
  // Convert to lowercase, remove extra spaces and punctuation
  const normalized = question
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s]/g, '')
    .trim();
  
  // Create a hash for the normalized question
  return crypto.createHash('md5').update(normalized).digest('hex');
};

/**
 * Get a cached response if available
 */
export const getCachedResponse = async (question: string): Promise<string | null> => {
  try {
    const key = normalizeQuestion(question);
    
    // Try in-memory cache first
    const memItem = memoryCache.get(`chat:response:${key}`);
    if (memItem && memItem.expiry > Date.now()) {
      return memItem.value;
    }
    
    // If Redis is available, try there
    if (redis && !redisConnectionError) {
      try {
        const cachedResponse = await redis.get(`chat:response:${key}`);
        return cachedResponse as string | null;
      } catch (error) {
        console.error('Redis cache get error:', error);
        redisConnectionError = true; // Flag Redis as unavailable
      }
    }
    
    return null;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
};

/**
 * Cache a response for future use
 */
export const cacheResponse = async (question: string, response: string): Promise<void> => {
  try {
    const key = normalizeQuestion(question);
    
    // Always cache in memory
    memoryCache.set(`chat:response:${key}`, {
      value: response,
      expiry: Date.now() + (CACHE_TTL * 1000)
    });
    
    // If Redis is available, cache there too
    if (redis && !redisConnectionError) {
      try {
        await redis.set(`chat:response:${key}`, response, { ex: CACHE_TTL });
      } catch (error) {
        console.error('Redis cache set error:', error);
        redisConnectionError = true; // Flag Redis as unavailable
      }
    }
  } catch (error) {
    console.error('Cache set error:', error);
  }
};

/**
 * Get cache statistics (with fallback)
 */
export const getCacheStats = async (): Promise<{ hits: number; misses: number }> => {
  try {
    if (redis && !redisConnectionError) {
      try {
        const stats = await redis.get('chat:cache:stats') as { hits: number; misses: number } | null;
        return stats || { hits: 0, misses: 0 };
      } catch (error) {
        console.error('Redis stats error:', error);
        redisConnectionError = true;
      }
    }
    
    // Fallback stats (no persistence)
    return { hits: 0, misses: 0 };
  } catch (error) {
    console.error('Cache stats error:', error);
    return { hits: 0, misses: 0 };
  }
};

/**
 * Record a cache hit (safely)
 */
export const recordCacheHit = async (): Promise<void> => {
  try {
    if (redis && !redisConnectionError) {
      try {
        const stats = await getCacheStats();
        await redis.set('chat:cache:stats', { ...stats, hits: stats.hits + 1 });
      } catch (error) {
        console.error('Redis record hit error:', error);
        redisConnectionError = true;
      }
    }
  } catch (error) {
    console.error('Record cache hit error:', error);
  }
};

/**
 * Record a cache miss (safely)
 */
export const recordCacheMiss = async (): Promise<void> => {
  try {
    if (redis && !redisConnectionError) {
      try {
        const stats = await getCacheStats();
        await redis.set('chat:cache:stats', { ...stats, misses: stats.misses + 1 });
      } catch (error) {
        console.error('Redis record miss error:', error);
        redisConnectionError = true;
      }
    }
  } catch (error) {
    console.error('Record cache miss error:', error);
  }
};
