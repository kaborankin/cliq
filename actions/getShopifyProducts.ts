"use server";

import { SHOPIFY_API_VERSION } from '@/lib/utils/shopify';
import { Product } from "@/types/Product";
import { handleApiError } from '@/lib/utils/apiUtils';

const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
  console.error("Shopify configuration missing. Please check your environment variables.");
}

const STOREFRONT_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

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
                  # Fetch multiple images (e.g., first 10)
                  images(first: 10) {
                    edges {
                      node {
                        url
                        altText # Optional: for better alt text
                      }
                    }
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
    
    return shopifyProducts.map(p => {
      // Extract image URLs from the images connection
      const imageUrls = p.images?.edges?.map((edge: any) => processShopifyImage(edge.node.url)) || [];
      const featuredImageUrl = processShopifyImage(p.featuredImage?.url) || '';

      const defaultVariant = p.variants?.edges?.length === 1 ? p.variants.edges[0].node : undefined;

      return {
        id: parseInt(p.id.split('/').pop() || '0'), // Consider changing Product.id to string
        external_id: p.handle,
        name: p.title,
        description: p.description || '',
        variants: p.variants?.edges?.length || 0,
        synced: 1,
        thumbnail: featuredImageUrl, // Use processed featured image as thumbnail
        images: imageUrls.length > 0 ? imageUrls : [featuredImageUrl].filter(img => !!img), // Assign the array of image URLs
        is_ignored: false,
        sync_product: {
          id: parseInt(p.id.split('/').pop() || '0'),
          external_id: p.handle,
          name: p.title,
          synced: 1,
          thumbnail_url: featuredImageUrl,
          is_ignored: false,
          images: imageUrls.length > 0 ? imageUrls : [featuredImageUrl].filter(img => !!img), // Also add to sync_product if needed
        },
        sync_variants: p.variants?.edges?.map((edge: any) => ({
          variant_id: parseInt(edge.node.id.split('/').pop() || '0'), // Consider changing variant_id to string
          external_id: edge.node.id, // Shopify variant GID
          retail_price: edge.node.price.amount,
          currency: edge.node.price.currencyCode,
          size: edge.node.title, // Or map selected options if needed
          // Ensure other required SyncVariant fields have defaults
          id: parseInt(edge.node.id.split('/').pop() || '0'),
          sync_product_id: parseInt(p.id.split('/').pop() || '0'),
          name: edge.node.title,
          synced: true,
          main_category_id: null,
          warehouse_product_variantid: null,
          sku: edge.node.sku || '', // Add SKU if available/needed
          product: { // Simplified product info for variant
             variant_id: parseInt(edge.node.id.split('/').pop() || '0'),
             product_id: parseInt(p.id.split('/').pop() || '0'),
             name: p.title,
          },
          files: [], // Default empty array
          options: [], // Default empty array
          color: '', // Default empty string
          availability_status: 'in_stock', // Assuming available if fetched
          printFileId: null,
        })) || [],
        // Default values for fields potentially not directly from Shopify product
        quantity: 0,
        size: '', // Should be derived from selected variant later
        variant_id: Number(defaultVariant?.id.split('/').pop() || 0),
        external_variant_id: defaultVariant?.id || '',
        price: p.priceRange?.minVariantPrice?.amount || '0', // Base price
        isInStock: true, // Or derive from `availableForSale` if fetched
        printful_id: p.id, // Using Shopify GID here, might need adjustment if mixing Printful
        categorySlug: p.handle, // Using handle as slug, adjust if needed
        printful_category: { // Default category info
          id: 0,
          title: "Shopify",
          parent_id: 0,
          image_url: "",
          slug: p.handle
        },
        provider: 'shopify', // Set provider
        shopifyHandle: p.handle, // Set Shopify handle
        featuredImage: { url: featuredImageUrl }, // Keep featured image object
      };
    });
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
