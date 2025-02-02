// app/collections/page.tsx

import React from 'react';
import {  getProductsByCategory } from "@/actions/products";
import ProductGrid from '@/components/ProductsGrid';
import { Product } from '@/types/Product';
import { CategorySidebar } from '@/components/CategorySidebar';
import { CategoryProvider } from '@/context/CategoryContext';


export const dynamic = 'force-dynamic';

export default async function AllProductsPage() {
  let products: Product[] = [];

  try {
    products = await getProductsByCategory();
  } catch (error) {
    console.error('Failed to fetch products:', error);
  }

  return (
     <CategoryProvider>
       <div className="flex">
          <CategorySidebar />
            <main className="container mx-auto px-4 py-8">
              <h1 className="text-3xl font-bold mb-6">All products</h1>
              {products.length > 0 ? (
                      <ProductGrid products={products} /> // Pass isAdmin prop
              ) : (
                <p>No products available at the moment. Please check back later.</p>
              )}
            </main>
          </div>
    </CategoryProvider>
  );
}