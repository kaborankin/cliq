'use client';

import React from 'react';
import { Product } from '@/types/Product';
import ProductCard from '@/components/ProductCard';

interface TrendingProductsGridProps {
  products: Product[];
}

const TrendingProductsGrid: React.FC<TrendingProductsGridProps> = ({ products }) => {

  if (!products || products.length === 0) {
    return <p className="text-gray-500 text-center">No featured products available at this time.</p>;
  }
    
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default TrendingProductsGrid;