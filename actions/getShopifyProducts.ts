"use server";

import { Product } from "@/types/Product";
import { handleApiError } from '@/lib/utils/apiUtils';

const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
  console.error("Shopify configuration missing. Please check your environment variables.");
}

const STOREFRONT_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`;

async function fetchShopifyProducts(): Promise<any[]> {
  if (!STOREFRONT_API_URL || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Shopify configuration missing");
    return [];
  }

  try {
    const response = await fetch(STOREFRONT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({
        query: `
          {
            products(first: 250) {
              edges {
                node {
                  id
                  title
                  handle
                  description
                  featuredImage {
                    url
                  }
                  priceRange {
                    minVariantPrice {
                      amount
                      currencyCode
                    }
                  }
                  variants(first: 10) {
                    edges {
                      node {
                        id
                        title
                        price {
                          amount
                          currencyCode
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        `,
      }),
      next: { revalidate: 3600 } // Set revalidation to 1 hour instead of 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Shopify products: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data.products.edges.map((edge: any) => edge.node);
  } catch (error) {
    handleApiError(error, 'Error in fetchShopifyProducts');
    return [];
  }
}

export async function getShopifyProducts(): Promise<Product[]> {
  try {
    console.log('Fetching Shopify products...');
    const shopifyProducts = await fetchShopifyProducts();
    console.log(`Successfully fetched ${shopifyProducts.length} Shopify products`);
    
    return shopifyProducts.map(p => ({
      id: parseInt(p.id.split('/').pop() || '0'),
      external_id: p.handle,
      name: p.title,
      description: p.description || '',
      variants: p.variants?.edges?.length || 0,
      synced: 1,
      thumbnail: processShopifyImage(p.featuredImage?.url) || '',
      is_ignored: false,
      sync_product: {
        id: parseInt(p.id.split('/').pop() || '0'),
        external_id: p.handle,
        name: p.title,
        synced: 1,
        thumbnail_url: processShopifyImage(p.featuredImage?.url) || '',
        is_ignored: false
      },
      sync_variants: p.variants?.edges?.map((edge: any) => ({
        variant_id: parseInt(edge.node.id.split('/').pop() || '0'),
        external_id: edge.node.id,
        retail_price: edge.node.price.amount,
        currency: edge.node.price.currencyCode,
        size: edge.node.title
      })) || [],
      quantity: 0,
      size: '',
      variant_id: 0,
      external_variant_id: '',
      price: p.priceRange?.minVariantPrice?.amount || '0',
      isInStock: true,
      printful_id: p.id,
      categorySlug: p.handle,
      printful_category: { 
        id: 0, 
        title: "Shopify", 
        parent_id: 0, 
        image_url: "", 
        slug: p.handle 
      }
    }));
  } catch (error) {
    handleApiError(error, 'Error in getShopifyProducts');
    return [];
  }
}

// Add image processing helper
function processShopifyImage(url: string | undefined): string {
  if (!url) return '';
  
  // Add Shopify image transformation parameters
  // Format: width=600&height=600&crop=center
  const baseUrl = url.split('?')[0];
  return `${baseUrl}?width=600&height=600&crop=center`;
}
