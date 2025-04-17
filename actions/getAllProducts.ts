// getAllProducts.ts
"use server";

import { Product, SyncVariant } from "@/types/Product";
// import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate'; // Commented out if only used for Printful
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import CustomDescription from "@/models/customDescription";
import dbConnect from "@/lib/dbConnect";
// import getProducts from './getProducts'; // Commented out Printful products import
import { getShopifyProducts } from './getShopifyProducts'; // Import Shopify products

// Commented out Printful specific types
/*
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
*/

// Keep isEnrichedProduct as it might still be useful for validation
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

// Commented out the entire Printful transformation function
/*
async function transformPrintfulProducts(rawProducts: PrintfulApiProduct[]): Promise<Product[]> {
  // ... (entire function content) ...
}
*/

export async function getAllProducts(): Promise<Product[]> {
    await dbConnect();
    try {
        console.log('Starting getAllProducts function (Shopify only)');

        // Commented out Printful fetching
        // const printfulProducts = await transformPrintfulProducts(await getProducts());
        // console.log(`Fetched ${printfulProducts.length} Printful products`);

        // Fetch Shopify products
        const shopifyProducts = await getShopifyProducts();
        console.log(`Fetched ${shopifyProducts.length} Shopify products`);

        // Combine Printful and Shopify products - Now only Shopify
        // const allProducts = [...printfulProducts, ...shopifyProducts];
        const allProducts = [...shopifyProducts]; // Use only Shopify products
        console.log(`Total products (Shopify only): ${allProducts.length}`);

        const customDescriptions = await CustomDescription.find().lean();
        const descriptionsMap = new Map(
            customDescriptions.map((desc: any) => [desc.product_id, desc.custom_description])
        );

        const finalProducts = allProducts.map(product => {
            // Ensure product.id is treated as a string for map lookup if necessary
            const productIdString = String(product.id); // Or product.external_id if that's the key
            return {
                ...product,
                customDescription: descriptionsMap.get(productIdString) || "",
            };
        });

        console.log(`Enriched ${finalProducts.length} products with custom descriptions`);
        return finalProducts;
    } catch (error) {
        console.error('Error in getAllProducts:', error);
        handleApiError(error, 'Error in getAllProducts');
        throw error; // Re-throw error after logging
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