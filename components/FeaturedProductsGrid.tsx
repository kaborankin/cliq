'use client';

import React from 'react';
import { Product } from '@/types/Product';
import ProductCard from '@/components/ProductCard';

interface FeaturedProductsGridProps {
  products: Product[];
}

const FeaturedProductsGrid: React.FC<FeaturedProductsGridProps> = ({ products }) => {

  if (!products || products.length === 0) {
    return <p className="text-gray-500 text-center">No featured products available at this time.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map(product => (
        // Removed isAdmin prop since it does not exist in ProductCardProps
        <ProductCard key={product.sync_product?.id ?? product.id} product={product} />
      ))}
    </div>
  );
};

export default FeaturedProductsGrid;