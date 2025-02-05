// getCategories.ts
"use server";

import { Category } from "@/types/Product";
import { handleApiError } from '@/lib/utils/apiUtils';
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';

interface PrintfulCategory {
    id: number;
    parent_id: number | null;
    image_url: string | null;
    title: string;
    catalog_position?: number;
    size?: string;
    slug:string
}

async function fetchPrintfulCategories(): Promise<PrintfulCategory[]> {
    const API_KEY = process.env.PRINTFUL_API_KEY;
    const API_URL = 'https://api.printful.com';

    try {
        const res = await fetchWithRevalidate(`${API_URL}/categories`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
            }
        });

        if (!res.ok) {
            console.error("Printful Categories API Error:", res.status, res.statusText);
            const errorText = await res.text();
            console.error("Error Text from API:", errorText);
            throw new Error(`Failed to fetch Printful categories: ${res.status} - ${res.statusText}`);
        }

        const data = await res.json() as { result: { categories: PrintfulCategory[] } , extra: [] , code:number};

        if (!data.result || !Array.isArray(data.result.categories)) { // Check nested structure
            throw new Error("Unexpected response structure from Printful Categories API");
        }

        // data.result.categories.forEach(cat => console.log("Category:", cat)); // Log each category

        return data.result.categories;
    } catch (error: any) {
        console.error("Error in fetchPrintfulCategories:", error);
        throw error;  // Re-throw to be handled in getAllProducts
    }
}

export async function getCategories(): Promise<Category[]> {
    try {
        const printfulCategories = await fetchPrintfulCategories();

        // Transform Printful categories to your Category interface
        const categories: Category[] = printfulCategories.map(cat => ({
          id: cat.id,
          name: cat.title, // added missing property
          title: cat.title, // ensure title property is present
          slug: cat.title.toLowerCase().replace(/\s+/g, '-'), // Generate slug from title
          imageUrl: cat.image_url || '', // map image_url to imageUrl
          parent_id: cat.parent_id || 0, // fallback if null
          catalog_position: cat.catalog_position || 0,
          size: cat.size || '',
      }));
      console.log("Category Slug Generated:", categories[categories.length -1].slug); //last item so its not too verbose
      return categories;

    } catch (error) {
        handleApiError(error, 'Error fetching categories');
        return [];
    }
}

export async function getPrintfulCategoryProducts(categoryId: number): Promise<any> {
    console.warn('getPrintfulCategoryProducts is deprecated and should not be used.');
    return [];
}