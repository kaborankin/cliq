'use client';

import React from 'react';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/types/Product';

interface TrendingProductsGridProps {
  products: Product[];
}

const TrendingProductsGrid: React.FC<TrendingProductsGridProps> = ({ products }) => {
  if (!products || products.length === 0) {
    return <p className="text-gray-500 text-center">No featured products available at this time.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default TrendingProductsGrid;