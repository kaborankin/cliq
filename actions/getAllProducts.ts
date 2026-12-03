// getAllProducts.ts
"use server";

import { Product, SyncVariant } from "@/types/Product";
// import { fetchWithRevalidate } from '@/lib/fetchWithRevalidate'; // Commented out if only used for Printful
import { handleApiError, withRetry } from '@/lib/utils/apiUtils';
import CustomDescription from "@/models/customDescription";
import dbConnect from "@/lib/dbConnect";
import { isAdminSession } from "@/lib/auth/config";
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

        // Fetch Shopify products (assuming it now returns products with an 'images' array)
        const shopifyProducts = await getShopifyProducts();
        console.log(`Fetched ${shopifyProducts.length} Shopify products`);

        // No need to combine if only using Shopify
        const allProducts = [...shopifyProducts];
        console.log(`Total products (Shopify only): ${allProducts.length}`);

        const customDescriptions = await CustomDescription.find().lean();
        const descriptionsMap = new Map(
            customDescriptions.map((desc: any) => [String(desc.product_id), desc.custom_description]) // Ensure key is string
        );

        const finalProducts = allProducts.map(product => {
            // Use the product's actual ID (string or number as defined) for lookup
            const productIdString = String(product.id); // Use the correct ID field
            return {
                ...product,
                // Ensure the images array from shopifyProducts is carried over
                images: product.images || [product.thumbnail], // Keep existing images or fallback
                customDescription: descriptionsMap.get(productIdString) || "",
            };
        });

        console.log(`Enriched ${finalProducts.length} products with custom descriptions`);
        return finalProducts;
    } catch (error) {
        // ...existing error handling...
        handleApiError(error, 'Error in getAllProducts');
        throw error;
    }
}

export const updateCustomDescription = async (
    product_id: string,
    description: string
) => {
    if (!await isAdminSession()) throw new Error("Unauthorized");
    if (typeof product_id !== "string" || !/^[1-9]\d{0,19}$/.test(product_id) ||
        typeof description !== "string" || description.length > 10000) {
        throw new Error("Invalid product description");
    }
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
    // Find using the correct ID type (string or number)
    return products.find((p) => String(p.id) === id) || null;
};
