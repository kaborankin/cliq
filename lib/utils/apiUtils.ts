export {}; // Ensure the file is treated as a module

import pThrottle from 'p-throttle';
import { NextResponse } from 'next/server';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import { RateLimiter } from 'limiter';

// Types
interface RateLimitConfig {
  REQUESTS_PER_SECOND: number;
  INTERVAL: number;
}

interface ApiErrorDetails {
  message: string;
  code?: string;
  status?: number;
}

type ApiHandler<T = unknown> = () => Promise<T>;

interface ApiHandlerResponse<T = unknown> {
  status: 'success' | 'error';
  data?: T;
  error?: string;
}

// Rate limiting configuration
const RATE_LIMITS: Record<string, RateLimitConfig> = {
  STRIPE: {
    REQUESTS_PER_SECOND: 50,
    INTERVAL: 1000,
  },
  SANITY: {
    REQUESTS_PER_SECOND: 30,
    INTERVAL: 1000,
  },
  PRINTFUL: {
    REQUESTS_PER_SECOND: 10,
    INTERVAL: 1000,
  },
  PRINTIFY: {
    REQUESTS_PER_SECOND: 10,
    INTERVAL: 1000,
  }
};

// Rate limiters
export const stripeRateLimiter = pThrottle({
  limit: RATE_LIMITS.STRIPE.REQUESTS_PER_SECOND,
  interval: RATE_LIMITS.STRIPE.INTERVAL,
});

export const sanityRateLimiter = pThrottle({
  limit: RATE_LIMITS.SANITY.REQUESTS_PER_SECOND,
  interval: RATE_LIMITS.SANITY.INTERVAL,
});

export const printfulRateLimiter = new RateLimiter({ tokensPerInterval: 10, interval: 'minute' });

export const printifyRateLimiter = pThrottle({
  limit: RATE_LIMITS.PRINTIFY.REQUESTS_PER_SECOND,
  interval: RATE_LIMITS.PRINTIFY.INTERVAL,
});

// Error handling
export class ApiError extends Error {
  public code: string;  // Ensure code is always a string
  public status: number;  // Ensure status is always a number
  public details?: ApiErrorDetails;

  constructor(message: string, code: string, status: number, details?: ApiErrorDetails) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/**
 * Handles API errors consistently across the application
 */
export function handleApiError(error: unknown, message: string = 'An error occurred') {
  // Log the error
  console.error(message, error);
  
  // Return a proper NextResponse with error details
  return NextResponse.json(
    { 
      error: typeof error === 'object' && error !== null && 'message' in error 
        ? (error as Error).message 
        : message 
    },
    { status: 500 }
  );
}

/**
 * Retry a function with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options = { maxRetries: 3, baseDelay: 300 }
): Promise<T> {
  let lastError: unknown;
  
  for (let attempt = 0; attempt < options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      // Skip delay on the last attempt
      if (attempt < options.maxRetries - 1) {
        const delay = options.baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

export async function fetchWithRateLimit(url: string, options: RequestInit = {}, retries = 3) {
  await printfulRateLimiter.removeTokens(1);
  return withRetry(() => fetchWithRevalidate(url, options), { maxRetries: retries, baseDelay: 300 });
}

// Fetch utilities
export const fetchWithTimeout = async <T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage: string
): Promise<T> => {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new ApiError(`${errorMessage}: Timeout after ${timeoutMs}ms`, 'TIMEOUT', 408));
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]);
};

// Validation utilities
export const validateResponse = <T>(
  response: Response,
  errorMessage: string
): Promise<T> => {
  if (!response.ok) {
    throw new ApiError(`${errorMessage}: ${response.statusText}`, 'API_ERROR', response.status);
  }
  return response.json();
};

// API Handler
export const createApiHandler = async <T>(handler: ApiHandler<T>): Promise<NextResponse<ApiHandlerResponse<T>>> => {
  try {
    const result = await handler();
    return NextResponse.json({
      status: 'success',
      data: result
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
};
export { fetchWithRevalidate }