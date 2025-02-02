// actions/getCategories.ts
"use server";

import { Category } from "@/types/Category";
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import { getAllProducts } from "@/actions/products";

interface PrintfulCategoryResponse {
    result: {
        categories: {
            id: number;
            title: string;
            parent_id: number | null;
        }[]
    }
}

declare global {
  interface String {
    hashCode(): number;
  }
}

async function fetchPrintfulCategories(): Promise<Category[]> {
    const API_KEY = process.env.PRINTFUL_API_KEY;
    const API_URL = 'https://api.printful.com';

    try {
         console.log(`[fetchPrintfulCategories] Starting`);

      const res = await withRetry(() => fetchWithRevalidate(`${API_URL}/categories`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
            }
        }), `Failed to fetch Printful categories`);

      if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          const errorMessage =  `Failed to fetch categories: ${errorData.message || res.statusText}`;
        console.error("[fetchPrintfulCategories] Error:", errorMessage)
         throw new Error(errorMessage);
      }

      const data = await res.json() as PrintfulCategoryResponse;
        
      if (!data?.result?.categories) {
         const errorMessage = "[fetchPrintfulCategories] Error: Invalid category API response";
        console.error(errorMessage, data)
         throw new Error(errorMessage);
      }

        const categories =  data.result.categories.map(cat => ({
            id: cat.id,
            name: cat.title,
            slug: cat.title.toLowerCase().replace(/\s+/g, '-'),
           parent_id: cat.parent_id !== null ? cat.parent_id : undefined,

        }));

           console.log(`[fetchPrintfulCategories] Success, Fetched ${categories.length} categories.`, categories.map(cat => cat.slug));
      return categories;

    } catch (error) {
         console.error('[fetchPrintfulCategories] Error:', error);
        handleApiError(error, 'Error in fetchPrintfulCategories');
        return [];
    }
}


export async function getCategories(): Promise<Category[]> {
    try {
       console.log(`[getCategories] Starting`);
        const [printfulCategories, allProducts] = await Promise.all([ // only get printful categories, no printify.
            fetchPrintfulCategories(),
            getAllProducts()
        ]);
         console.log(`[getCategories] Fetched printful categories ${printfulCategories.length}`);

      const uniqueCategories = new Map<string, Category>();
        
      printfulCategories.forEach(category => {
          if (!uniqueCategories.has(category.slug)){
               uniqueCategories.set(category.slug, category)
          }
        })



    const categories =  Array.from(uniqueCategories.values())

        console.log(`[getCategories] Returning ${categories.length} categories.`);
        return categories;
    } catch (error) {
         console.error('[getCategories] Error:', error);
        handleApiError(error, 'Error fetching categories');
        return [];
    }
}


export async function getPrintfulCategoryProducts(categoryId: number): Promise<any> {
    console.warn('getPrintfulCategoryProducts is deprecated and should not be used.');
    return [];
}

// Function to generate a hash code for a string
String.prototype.hashCode = function(): number {
  let hash = 0, i, chr;
  if (this.length === 0) return hash;
  for (i = 0; i < this.length; i++) {
    chr = this.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
};