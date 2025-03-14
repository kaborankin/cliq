"use server";
import { Product, SyncVariant } from "@/types/Product";
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import { RateLimiter } from 'limiter';

interface PrintfulApiProduct {
  id: number;
  external_id: string;
  name: string;
  description?: string;
  variants?: number;
  synced?: number;
  thumbnail_url?: string;
  is_ignored?: boolean;
  variant_id?: number;
  external_variant_id?: string;
  retail_price?: string;
  sync_variants?: any[];
}

interface PrintfulApiResponse {
  result: PrintfulApiProduct[]
}

interface PrintfulApiError {
  message?: string;
}

const API_KEY = process.env.PRINTFUL_API_KEY;
if (!API_KEY) {
  console.error("Printful API KEY is not defined. Please check your environment variables.");
}
const API_URL = 'https://api.printful.com';
const printfulRateLimiter = new RateLimiter({ tokensPerInterval: 10, interval: 'minute' });

async function fetchPrintfulProducts(offset = 0, limit = 20) {
  try {
    const res = await withRetry(() => fetchWithRevalidate(`${API_URL}/store/products?limit=${limit}&offset=${offset}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      }
    }), { maxRetries: 3, baseDelay: 300 }); // Fixed: Pass options object instead of string

    if (!res.ok) {
      let errorData: PrintfulApiError = {}
      try {
        errorData = await res.json() as PrintfulApiError;
      } catch (error) {
        const errorText = await res.text()
        console.error(`Failed to parse error response: ${errorText}`, error);
      }
      throw new Error(`Failed to fetch data: ${errorData.message || res.statusText}`);
    }
    const data = await res.json() as PrintfulApiResponse;

    return data.result || [];
  } catch (error) {
    handleApiError(error, 'Error in fetchPrintfulProducts');
    return [];
  }
}

const getProducts = async (): Promise<PrintfulApiProduct[]> => {
  const limit = 20;
  let offset = 0;
  const allProducts: PrintfulApiProduct[] = [];
  let hasMore = true;

  try {
    while (hasMore) {
      await printfulRateLimiter.removeTokens(1);
      console.log(`Fetching products: offset=${offset}, limit=${limit}`); // Debug log
      const products = await fetchPrintfulProducts(offset, limit);
      allProducts.push(...products);

      if (products.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }
    }

    console.log(`Total products fetched from Printful: ${allProducts.length}`);
    return allProducts;
  } catch (error) {
    handleApiError(error, 'Error in getProducts');
    return [];
  }
};

export default getProducts;