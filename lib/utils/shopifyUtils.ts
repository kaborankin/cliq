import { RateLimiter } from '@/lib/utils/rateLimiter';

// Initialize rate limiter (40 requests per minute for Shopify API)
const rateLimiter = new RateLimiter(40, 60000);

export class ShopifyError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ShopifyError';
  }
}

export async function validateShopifyResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ShopifyError(
      errorData.message || 'Shopify API request failed',
      response.status,
      errorData.code
    );
  }

  // Check rate limit headers
  const remainingRequests = parseInt(response.headers.get('X-Shopify-Shop-Api-Call-Limit')?.split('/')[0] || '0');
  if (remainingRequests < 5) {
    // Wait for a short period if we're close to the limit
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return response;
}

export const withRateLimit = async <T>(fn: () => Promise<T>): Promise<T> => {
  await rateLimiter.acquire();
  try {
    return await fn();
  } finally {
    rateLimiter.release();
  }
};
