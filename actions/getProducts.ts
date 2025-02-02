"use server"

import { Product } from '@/types/Product';
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';


// Add interface for raw Printful API response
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
  
  // Fetch products from Printful
export const fetchPrintfulProducts = async (): Promise<Product[]> => {
    const API_KEY = process.env.PRINTFUL_API_KEY;
    const API_URL = 'https://api.printful.com';
    const limit = 20;
    let offset = 0;
    let allProducts: PrintfulApiProduct[] = [];
    let hasMore = true;
  
    try {
      while (hasMore) {
        console.log(`Fetching products: offset=${offset}, limit=${limit}`); // Debug log
  
        const res = await withRetry(() => fetchWithRevalidate(`${API_URL}/store/products?limit=${limit}&offset=${offset}`, {
            method: "GET",
             headers: {
              Authorization: `Bearer ${API_KEY}`,
              "Content-Type": "application/json",
            }
        }), `Failed fetching printful products with offset=${offset}`);

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
           throw new Error(`Failed to fetch data: ${errorData.message || res.statusText}`);
        }
  
        const data = await res.json();
        console.log('Printful API Response:', JSON.stringify(data, null, 2));
        
        if (!data.result) {
          throw new Error('Invalid API response format');
        }
  
        const rawProducts = Array.isArray(data.result) ? data.result : [];
        
        allProducts.push(...rawProducts);
  
        if (rawProducts.length < limit) {
          hasMore = false;
        } else {
          offset += limit;
        }
      }
  
      console.log(`Total products fetched from Printful: ${allProducts.length}`);
       return await transformPrintfulProducts(allProducts);
  
    } catch (error) {
        handleApiError(error, 'Error in fetchPrintfulProducts');
        return []; // Ensure a Product[] is always returned
    }
};
  
  // Transform products from Printful API to Product type
const transformPrintfulProducts = async (rawProducts: PrintfulApiProduct[]): Promise<Product[]> => {
  const API_KEY = process.env.PRINTFUL_API_KEY;
  const API_URL = 'https://api.printful.com';
  return await Promise.all(
    rawProducts.map(async (raw: PrintfulApiProduct) => {
      // Fetch variants for each product
      const variantRes = await fetchWithRevalidate(`${API_URL}/store/products/${raw.id}`, {
          method: "GET",
          headers: {
              Authorization: `Bearer ${API_KEY}`,
              "Content-Type": "application/json",
          }
      });
      
      const variantData = await variantRes.json();
      const sync_variants = variantData.result.sync_variants || [];
      // Extract category id from detailed product response
      const categoryId = variantData.result?.category_id || null;
  
      return {
          id: raw.id,
          external_id: raw.external_id,
          description: raw.description || '',
          name: raw.name,
          variants: raw.variants || 0,
          synced: raw.synced || 0,
          thumbnail: raw.thumbnail_url || '',
          is_ignored: raw.is_ignored || false,
          sync_product: {
            id: raw.id,
            external_id: raw.external_id,
            name: raw.name,
            synced: raw.synced || 0,
            thumbnail_url: raw.thumbnail_url || '',
            is_ignored: raw.is_ignored || false
           },
          sync_variants,
          quantity: 0,
          size: '',
          variant_id: raw.variant_id || 0,
          external_variant_id: raw.external_variant_id || '',
          price: sync_variants[0]?.retail_price || '0',
          isInStock: true,
          printful_id: String(raw.id),
          // NEW: assign the fetched category id
          printful_category_id: categoryId
      };
    })
  );
};