// getAllProducts.ts
"use server";

import { Product, SyncVariant } from "@/types/Product";
import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate';
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import CustomDescription from "@/models/customDescription";
import dbConnect from "@/lib/dbConnect";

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
    sync_variants?: SyncVariant[];

}

interface PrintfulCategory {
    id: number;
    parent_id: number | null;
    image_url: string | null;
    title: string;
    catalog_position?: number;
    size?: string;
    slug?: string;
}

function isEnrichedProduct(p: unknown): p is Product {
  if (!p || typeof p !== 'object') return false;
  const product = p as any;

  return (
    typeof product.id === 'number' &&
    typeof product.external_id === 'string' &&
    typeof product.name === 'string' &&
    ('description' in product ? typeof product.description === 'string' : true) &&
    typeof product.variants === 'number' &&
    typeof product.synced === 'number' &&
    typeof product.thumbnail === 'string' &&
    typeof product.is_ignored === 'boolean' &&
    typeof product.quantity === 'number' &&
    typeof product.size === 'string' &&
    typeof product.variant_id === 'number' &&
    typeof product.external_variant_id === 'string' &&
    typeof product.price === 'string' &&
    typeof product.isInStock === 'boolean' &&
    Array.isArray(product.sync_variants)
  );
}

async function transformPrintfulProducts(rawProducts: PrintfulApiProduct[]): Promise<Product[]> {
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

      const variantData = await variantRes.json() as { result: { sync_variants: SyncVariant[] } };
      const sync_variants = variantData.result.sync_variants || [];

      // Extract category information from the first variant (if available)
      const firstVariant = sync_variants.length > 0 ? sync_variants[0] : null;
      const categoryInfo = firstVariant
          ? {
              id: firstVariant.main_category_id || 0,
              title: firstVariant.product.name,
              parent_id: 0,               // default value (update as needed)
              image_url: '',              // default empty string
              slug: firstVariant.product.name.toLowerCase().replace(/\s+/g, '-')
          }
          : { 
              id: 0, 
              title: "Uncategorized",
              parent_id: 0,
              image_url: '',
              slug: 'uncategorized'
          };

      return {
          id: raw.id,  // changed from String(raw.id) to raw.id (number)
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
          // Always convert the price (from raw.retail_price if available) to pounds by dividing by 100
          price: sync_variants[0]?.retail_price || '0',
          isInStock: true,
          printful_id: String(raw.id),
          categorySlug: raw.name.toLowerCase().replace(/\s+/g, '-'),
           printful_category: categoryInfo || { id: 0, title: "Uncategorized", parent_id: 0, image_url:"",slug:"" }
      };
      })
  );
}



export async function getAllProducts(): Promise<Product[]> {
    await dbConnect();
    try {
        console.log('Starting getProducts function');
         const API_KEY = process.env.PRINTFUL_API_KEY;
         const API_URL = 'https://api.printful.com';
         const productsRes = await fetchWithRevalidate(`${API_URL}/store/products`, {
              method: "GET",
               headers: {
                    Authorization: `Bearer ${API_KEY}`,
                     "Content-Type": "application/json",
                 }
          });

         const productData = await productsRes.json() as { result: PrintfulApiProduct[] };

          const rawPrintfulProducts = productData.result
        console.log(`Fetched ${rawPrintfulProducts.length} Printful products`);
         if (!rawPrintfulProducts.length) {
             throw new Error('No products fetched from Printful');
         }

          const printfulProducts = await transformPrintfulProducts(rawPrintfulProducts);
        const customDescriptions = await CustomDescription.find().lean();
        const descriptionsMap = new Map(
            customDescriptions.map((desc: any) => [desc.product_id, desc.custom_description])
        );


        const finalProducts = printfulProducts.map(product => {
         //   const category = categoryMap.get(product.id)
            return{
            ...product,
            customDescription: descriptionsMap.get(String(product.id)) || "",
        }});

        console.log(`Enriched ${finalProducts.length} products with custom descriptions`);
        return finalProducts;
    } catch (error) {
        console.error('Error in getAllProducts:', error);
        handleApiError(error, 'Error in getAllProducts');
        throw error;
    }
}

export const updateCustomDescription = async (
    product_id: string,
    description: string
) => {
    await dbConnect();
    const updatedDescription = await CustomDescription.findOneAndUpdate(
        { product_id },
        { custom_description: description },
        { upsert: true, new: true }
    );

    return {
       product_id: updatedDescription?.product_id || null,
        custom_description: updatedDescription?.custom_description || ""
    }

};

export const getCustomDescription = async (product_id: string) => {
    await dbConnect();
    const customDescription =  await CustomDescription.findOne({ product_id });
    return {
        product_id: customDescription?.product_id || null,
         custom_description: customDescription?.custom_description || ""
    };
};

export const getProductById = async (id: string): Promise<Product | null> => {
    const products = await getAllProducts();
    return products.find((p) => String(p.id) === id) || null;
};