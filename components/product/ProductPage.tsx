// ProductPage.tsx
'use client';
import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import { SyncVariant, Product } from "@/types/Product";
import { useCart } from "@/context/CartContext";
import { Toaster, toast } from "react-hot-toast";
import { placeholderImageUrl } from '@/lib/utils/utils';
import TrendingProductsGrid from "@/components/TrendingProductsGrid";
import Link from 'next/link';
// import YotpoProductReviews from './YotpoProductReviews'; // Removed Yotpo import
import { getTrendingProducts } from "@/actions/getTrendingProducts";

interface ProductPageProps {
    product: Product;
}

const ProductPage: React.FC<ProductPageProps> = ({ product }) => {
    console.log('ProductPage - product:', product);

    const [quantity, setQuantity] = useState(1);
    const initialVariant = useMemo(() => {
        return product.sync_variants && product.sync_variants.length > 0
            ? product.sync_variants[0]
            : null;
    }, [product.sync_variants]);
    const [selectedVariant, setSelectedVariant] = useState<SyncVariant | null>(initialVariant);
    const { addToCart } = useCart();

    const description = useMemo(() => {
      return product.customDescription || product.description;
    }, [product.customDescription, product.description]);

    const handleVariantChange = useCallback((variant: SyncVariant) => {
        setSelectedVariant(variant);
        setQuantity(1);
    }, []);

    useEffect(() => {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            event: 'productView',
            productName: product.name,
            productId: product.id,
            productImageUrl: product.thumbnail, // Optional
        });
    }, [product]);

    const handleAddToCart = useCallback(() => {
        if (!selectedVariant) {
            toast.error('Please select a variant');
            return;
        }

        const item = {
            id: Number(product.id),
            name: product.name,
            variant_id: selectedVariant.variant_id,
            external_variant_id: selectedVariant.external_id,
            quantity: quantity,
            price: selectedVariant.retail_price,
            url: `/products/${product.external_id}`,
            thumbnail: product.thumbnail,
            size: selectedVariant.size
        };

        addToCart(item);
        toast.success("Product added to cart!");

        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            event: 'addToCart',
            productName: product.name,
            productId: product.id,
            productPrice: selectedVariant.retail_price,
        });
    }, [product, selectedVariant, quantity, addToCart]);

    const imageUrl = useMemo(() => {
        return product.thumbnail || placeholderImageUrl;
    }, [product.thumbnail]);

    const productTitle = useMemo(() => {
        return product.sync_product?.name || product.name;
    }, [product]);

    const selectedPrice = useMemo(() => {
        return selectedVariant?.retail_price || "0";
    }, [selectedVariant]);

    const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  
    const hasFetchedRef = useRef(false);
    
    useEffect(() => {
      if (hasFetchedRef.current) return;
      hasFetchedRef.current = true;
      
      const fetchTrending = async () => {
        try {
          const trending = await getTrendingProducts();
          setTrendingProducts(trending);
        } catch (error) {
          console.error("Failed to fetch trending products:", error);
        }
      };
      
      fetchTrending();
    }, []);

    const formatDescription = (description: string | undefined) => {
        if (!description) return <p className="body-text-light">No description available</p>;

        const paragraphs = description
            .split(/\n|\.|\./)
            .filter(para => para.trim().length > 0)
            .map(para => para.trim());

        return (
            <div className="text-left body-text space-y-2">
                {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>
        );
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <nav className="mb-8 text-sm">
                <ol className="flex flex-wrap items-center space-x-2">
                    <li><Link href="/" className="text-gray-500 hover:text-primary">Home</Link></li>
                    <li className="text-gray-500">/</li>
                    <li className="text-primary">{product.name}</li>
                </ol>
            </nav>

            {/* Product Title Above All - Keep Bold */}
            <h1 className="text-2xl lg:text-3xl font-bold mb-4 text-center lg:text-left">{productTitle}</h1>

            {/* Product Main Section */}
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12">
               
                  {/* Image Section - Always Full Width on Mobile, 50% on Desktop */}
                    <div className="w-full lg:w-1/2">
                        <Image
                            src={imageUrl}
                            alt={`Detailed view of ${productTitle}`}
                            width={1000}
                            height={1000}
                            className="object-contain"
                            priority
                            style={{
                                maxWidth: '100%',
                                height: 'auto',
                                maxHeight: '500px',
                            }}
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = placeholderImageUrl;
                            }}
                        />
                    </div>

                    {/* Product Info Section */}
                    <div className="w-full lg:w-1/2 flex flex-col">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        {/* Price information without star rating widget */}
                        <div className="flex flex-col items-end w-full">
                            <p className="text-2xl font-bold text-primary sm:ml-auto">
                                £{selectedPrice} {selectedVariant?.currency}
                            </p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <label className="font-normal">Quantity:</label>
                            <div className="flex items-center border rounded">
                                <button 
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    className="px-3 py-1 hover:bg-gray-100"
                                >
                                    -
                                </button>
                                <input
                                    type="number"
                                    min="1"
                                    max="99"
                                    value={quantity}
                                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                    className="w-12 text-center border-x py-1"
                                />
                                <button 
                                    onClick={() => setQuantity(q => Math.min(99, q + 1))}
                                    className="px-3 py-1 hover:bg-gray-100"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>

                        {/* Variants/Sizes */}
                        {product.sync_variants && product.sync_variants.length > 1 && (
                            <div className="mb-6">
                                <h3 className="subheading-text mb-2 text-right">Select Size</h3>
                                <div className="flex flex-wrap gap-2 justify-center lg:justify-end">
                                    {product.sync_variants.map((variant: SyncVariant) => (
                                        <button
                                            key={variant.external_id}
                                            onClick={() => handleVariantChange(variant)}
                                            className={`px-4 py-2 rounded-md border-2 transition-colors
                                                ${variant.external_id === selectedVariant?.external_id
                                                    ? 'border-primary bg-primary text-white'
                                                    : 'border-gray-200 hover:border-primary'
                                                }`}
                                        >
                                            {variant.size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Add to Cart Button */}
                        <button
                            onClick={handleAddToCart}
                            className="py-2 px-4 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors mb-6 flex items-center justify-center max-w-xs ml-auto mt-4"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Add to Cart
                        </button>

                        {/* Description Section */}
                        <div className="prose max-w-none mx-auto lg:ml-auto">
                            <h3 className="subheading-text mb-2 text-center lg:text-right">Description</h3>
                            <div className="bg-gray-50 rounded-lg p-4 max-w-md">
                                {formatDescription(description)}
                            </div>
                        </div>
                        {/* Removed YotpoProductReviews component */}
                    </div>
                </div>

            <section className="mt-12 px-4">
                <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
                <TrendingProductsGrid products={trendingProducts} />
            </section>

            <Toaster position="bottom-center" />
        </div>
    );
};

export default ProductPage;