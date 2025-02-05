// app/collections/[slug]/page.tsx
import { notFound } from 'next/navigation';
import ProductGrid from '../../../components/ProductsGrid';
import { Product } from '@/types/Product';
import { getAllProducts } from '@/actions/getAllProducts';
import type { Metadata } from 'next';

export interface PageProps {
  params: Promise <{ categorySlug: string }>; // changed from slug to categorySlug
}

const normalizeSlug = (str: string): string =>
  str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const getCategoryProducts = async (categorySlug: string): Promise<Product[]> => {
  try {
    const allProducts = await getAllProducts();
    const categoryProducts = allProducts.filter(
      (product) =>
        normalizeSlug(product.printful_category?.title || '') === normalizeSlug(categorySlug)
    );
    return categoryProducts;
  } catch (error) {
    console.error(`Error fetching products for category ${categorySlug}:`, error);
    return [];
  }
};

export const revalidate = 3600;

export default async function Page({ params }: PageProps) {
  const resolvedParams = await Promise.resolve(params);
  // Decode the URL-encoded categorySlug
  const categorySlug = decodeURIComponent(resolvedParams.categorySlug);
  console.log('Category Slug Received:', categorySlug);
  
  if (!categorySlug) return notFound();
  
  const products = await getCategoryProducts(categorySlug);
  if (!products.length) return notFound();
  
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{categorySlug}</h1>
      <ProductGrid products={products} />
    </div>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const categorySlug = decodeURIComponent(resolvedParams.categorySlug);
  return {
    title: `Category ${categorySlug}`,
    description: `Products in the ${categorySlug} category`,
  };
}