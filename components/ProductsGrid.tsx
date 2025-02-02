"use client";
// components/product/ProductGrid.tsx
import React from 'react';
import ProductCard from './ProductCard';
import { Product } from '@/types/Product';

interface ProductGridProps {
    products: Product[];
}

const ProductsGrid: React.FC<ProductGridProps> = ({ products }) => { 
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
                <ProductCard key={product.sync_product?.id ?? product.id} product={product} />
            ))}
        </div>
    );
};

export default ProductsGrid;