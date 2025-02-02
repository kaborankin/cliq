import React from "react";
import { getProductsByCategory } from "@/actions/products";
import ProductGrid from "@/components/ProductsGrid";
import { CategorySidebar } from '@/components/CategorySidebar';
import { CategoryProvider } from '@/context/CategoryContext';

interface CategoryPageProps {
    params: Promise<{ categorySlug?: string }>;
}

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { categorySlug } = await params;
    const products = await getProductsByCategory(categorySlug);
    return (
        <CategoryProvider>
            <div className="flex">
                <CategorySidebar />
                <main className="container mx-auto px-4 py-8">
                    <h1 className="text-3xl font-bold mb-6 capitalize">{categorySlug ? categorySlug : 'All Products'}</h1>
                    {products.length > 0 ? (
                        <ProductGrid products={products} />
                    ) : (
                            <p>No products available in this category.</p>
                    )}
                </main>
            </div>
        </CategoryProvider>
    );
}