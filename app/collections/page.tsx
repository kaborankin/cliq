// app/products/page.tsx

import React from 'react';
import { getAllProducts } from '@/actions/getAllProducts';
import ProductsGrid from '@/components/ProductsGrid';
import { Metadata } from 'next';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Products | Primedep',
  description: 'Browse our collection of gym gear and accessories.',
};

export const revalidate = 3600; // Revalidate this page every hour

export default async function CollectionsPage() {
  const products = await getAllProducts();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">All Products</h1>
      <ProductsGrid products={products} />
    </div>
  );
}