// utils/productValidation.ts
import { Product, SyncVariant } from '@/types/Product';

export function validateProduct(product: any): Product {
  if (!product?.sync_product?.id || !product?.sync_variants?.length) {
    throw new Error('Invalid product data');
  }

  // Ensure required fields exist
  const validatedProduct = {
    ...product,
    sync_product: {
      ...product.sync_product,
      thumbnail_url: product.sync_product.thumbnail_url || '/placeholder.jpg',
      name: product.sync_product.name || 'Unnamed Product',
    },
    sync_variants: product.sync_variants.map((variant: SyncVariant) => ({
      ...variant,
      retail_price: variant.retail_price || '0.00',
      currency: variant.currency || 'GBP',
      size: variant.size || 'One Size',
    })),
  };

  return validatedProduct;
}