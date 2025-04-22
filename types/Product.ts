// Generic Sync Types
export interface SyncProduct {
  id: number;
  external_id: string;
  name: string;
  synced: number;
  thumbnail_url: string;
  is_ignored: boolean;
}

export type SyncVariantOption = {
  id: string;
  value: string | string[] | number | boolean | { [key: string]: any }
}

export interface SyncVariant {
  variant_id: number;
  external_id: string;
  retail_price: string;
  currency: string;
  size: string;
  // Add other properties as needed
}

export interface SyncVariant {
  id: number;
  external_id: string;
  sync_product_id: number;
  name: string;
  synced: boolean;
  variant_id: number;
  main_category_id: number | null;
  warehouse_product_variantid: string | null;
  retail_price: string;
  sku: string;
  currency: string;
  product: {
    variant_id: number;
    product_id: number;
    image?: string;
    name: string;
  };
  files: Array<{ // Add files property
    id: number;
    type: string;
    hash: string;
    url: string | null;
    filename: string;
    mimeType: string;
    size: number;
    width: number;
    height: number;
    dpi: number;
    status: string;
    created: number;
  }>;
  options: Array<{
    id: string;
    value: string | string[];
  }>;
  is_ignored: boolean;
  size: string;
  color: string;
  availability_status: string;
  printFileId: number | null; // Add printFileId property
}

// Stripe Types
export interface StripeProduct {
  id: string;
  object: string;
  active: boolean;
  description: string | null;
  images: string[];
  livemode: boolean;
  metadata: any;
  name: string;
  default_price: string | null;
}

// Printful Types
export interface PrintfulVariant {
  id: number;
  name: string;
  retail_price: string;
}
export interface PrintfulApiProduct {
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

// Added new interface for PrintfulCategory
export interface PrintfulCategory {
  id: number;
  title: string;
  parent_id: number;
  image_url: string;
  slug: string;
}

export interface Product {
  id: number; // Or string if Shopify IDs are used
  external_id: string;
  name: string;
  description?: string;
  variants: number; // This might be specific to Printful, review if needed
  synced: number; // This might be specific to Printful, review if needed
  thumbnail: string; // Main image URL
  is_ignored: boolean; // This might be specific to Printful, review if needed
  sync_product?: {
    id: number;
    external_id: string;
    name: string;
    synced: number;
    thumbnail_url: string;
    is_ignored: boolean;
    // Add images here if Printful sync_product provides them
    images?: string[];
  };
  sync_variants: SyncVariant[];
  quantity: number; // This seems like cart-specific data, might not belong here
  size: string; // This seems variant-specific, might not belong here
  variant_id: number; // This seems variant-specific, might not belong here
  external_variant_id: string; // This seems variant-specific, might not belong here
  price: string | number; // Allow price to be string or number
  isInStock: boolean; // This seems variant-specific, might not belong here
  printful_id?: string; // Keep optional if mixing sources
  categorySlug?: string; // Keep optional
  printful_category?: { // Keep optional
    id: number;
    title: string;
    parent_id: number;
    image_url: string;
    slug: string;
  };
  customDescription?: string | null;
  // Add Shopify-specific properties here
  shopifyHandle?: string;
  featuredImage?: { // Keep for main image consistency
    url: string;
  };
  images?: string[]; // Add this for multiple Shopify images
  provider?: 'shopify' | 'printful'; // Add provider field
}

// Cart Types
export interface CartItem {
  id: number;
  name: string;
  productName?: string;
  description?: string;
  thumbnail: string;
  quantity: number;
  size: string;
  variant_id: number;
  external_variant_id?: string;
  printful_id?: string;  // Add this field to hold Shopify product IDs
  isShopify?: boolean;   // Add explicit flag for platform
  price: string;
  provider?: 'shopify' | 'printful'; // Add explicit provider field
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Category Type
export interface Category {
  id: number;
  title: string;
  imageUrl: string; // Optional property
  slug: string;
  parent_id?: number | null;
}

// Store Type
export interface StoreInfo {
  id: number;
  name: string;
  type: string;
}
// State Type
export interface StateProps {
  shopping: {
    productData: Product[];
    userInfo: {};
    orderData: {
      order: Product[];
    };
  };
}
// Checkout Item Type
export interface CheckoutItem {
  id: string;
  quantity: number;
  price: number;
  name: string;
  description?: string;
  size?: string;
  thumbnail?: string;
  productName: string;
}

import { Document as MongooseDocument } from "mongoose";

export interface ReviewDocument extends MongooseDocument {
  productId: number;
  rating: number;
  text: string;
  images: string[];
  createdAt: string
}

export function isValidProductId(id: unknown): id is number {
  return typeof id === 'number' && !isNaN(id);
}