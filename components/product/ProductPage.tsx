// ProductPage.tsx
'use client';
import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { SyncVariant, Product } from "@/types/Product";
import { useCart } from "@/context/CartContext";
import { Toaster, toast } from "react-hot-toast";
import TrendingProductsGrid from "@/components/TrendingProductsGrid";
import Link from 'next/link';
import { getAllProducts } from "@/actions/getAllProducts";
import ProductGallery from "./ProductGallery";
// Import analytics utility functions
import { trackProductView, trackAddToCart } from "@/lib/utils/analytics";
// Import the PingTracker component
import PingTracker from "@/components/analytics/PingTracker";
// Import the new ReviewsSection component
import ReviewsSection from "@/components/ReviewsSection";

// Remove the DataLayerItem interface as it's now handled by analytics util functions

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

    useEffect(() => {
        // Use the utility function instead of direct dataLayer manipulation
        trackProductView({
            id: product.id,
            name: product.name,
            price: product.price,
            variant: selectedVariant?.size,
            category: product.categorySlug
        });
    }, [product, selectedVariant]);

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
            size: selectedVariant.size,
        };

        addToCart(item);
        toast.success("Product added to cart!");

        // Use the utility function for better tracking
        trackAddToCart({
            id: product.id,
            name: product.name,
            price: selectedVariant.retail_price,
            quantity: quantity,
            variant: selectedVariant.size,
            category: product.categorySlug
        });
    }, [product, selectedVariant, quantity, addToCart]);

    const productTitle = useMemo(() => {
        return product.sync_product?.name || product.name;
    }, [product]);

    const selectedPrice = useMemo(() => {
        return selectedVariant?.retail_price || "0";
    }, [selectedVariant]);

    const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  
    const hasFetchedRef = useRef(false);
    
    useEffect(() => {
      if (hasFetchedRef.current) return;
      hasFetchedRef.current = true;
      
      const fetchRandomProducts = async () => {
        try {
            // Get all products
            const allProducts = await getAllProducts();
            
            // Filter out the current product
            const otherProducts = allProducts.filter(p => p.id !== product.id);
            
            // Get 4 random products or all if less than 4 are available
            const randomProducts = getRandomProducts(otherProducts, 4);
            
            setSuggestedProducts(randomProducts);
        } catch (error) {
            console.error("Failed to fetch random products:", error);
        }
      };
      
      fetchRandomProducts();
    }, [product.id]);
    
    // Helper function to get random products
    const getRandomProducts = (products: Product[], count: number): Product[] => {
        const shuffled = [...products].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, Math.min(count, products.length));
    };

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

    // Use product.images directly, fallback to thumbnail
    const galleryImages = (product.images && product.images.length > 0)
        ? product.images
        : [product.thumbnail].filter(img => !!img); // Ensure thumbnail exists

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb navigation with retro styling - updated with transparent border */}
            <nav className="mb-8 text-sm bg-gray-100 p-2 rounded-md border-2 border-gray-200 shadow-sm">
                <ol className="flex flex-wrap items-center space-x-2">
                    <li><Link href="/" className="text-primary hover:text-primary-dark">Home</Link></li>
                    <li className="text-black">/</li>
                    <li className="text-black font-bold">{product.name}</li>
                </ol>
            </nav>

            {/* Product Title in pixel-style box - updated with transparent border */}
            <div className="border-4 border-gray-200 bg-white p-4 rounded-lg mb-8 text-center shadow-md">
                <h1 className="text-2xl lg:text-3xl font-bold text-primary">{productTitle}</h1>
            </div>

            {/* Product Main Section */}
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12">
                {/* Gallery Section - updated with transparent border */}
                <div className="w-full lg:w-1/2 border-4 border-gray-200 bg-white rounded-lg p-4 shadow-md">
                    <ProductGallery images={galleryImages} alt={productTitle} />

                    {/* Add PingTracker here */}
                    <div className="mt-4 border-t-2 border-gray-100 pt-4">
                        <PingTracker pageId={`product-${product.id}`} />
                    </div>
                </div>

                {/* Product Info Section */}
                <div className="w-full lg:w-1/2 flex flex-col space-y-6">
                    {/* Price and quantity - updated with transparent border */}
                    <div className="border-4 border-gray-200 bg-white rounded-lg p-4 shadow-md">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            {/* Price information */}
                            <div className="bg-emerald-100 p-3 rounded-lg border-2 border-emerald-500">
                                <p className="text-2xl font-bold text-primary">
                                    £{selectedPrice} {selectedVariant?.currency}
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <label className="font-normal">Quantity:</label>
                                <div className="flex items-center border-2 border-indigo-900 rounded">
                                    <button 
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="px-3 py-1 hover:bg-gray-100 border-r-2 border-indigo-900"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        max="99"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                        className="w-12 text-center py-1"
                                    />
                                    <button 
                                        onClick={() => setQuantity(q => Math.min(99, q + 1))}
                                        className="px-3 py-1 hover:bg-gray-100 border-l-2 border-indigo-900"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Optional Size/Variant Selection - MOVED outside the color selection */}
                    {product.sync_variants && product.sync_variants.length > 1 && (
                        <div className="border-4 border-gray-200 bg-white rounded-lg p-4 shadow-md">
                            <h3 className="text-lg font-bold mb-2 text-center border-b-2 border-gray-200 pb-2">Select Color</h3>
                            <div className="flex flex-wrap gap-2 justify-center mt-3">
                                {product.sync_variants.map((variant) => (
                                    <button
                                        key={variant.variant_id}
                                        onClick={() => setSelectedVariant(variant)}
                                        className={`px-4 py-2 rounded-md border-2 transition-colors
                                            ${selectedVariant?.variant_id === variant.variant_id 
                                                ? 'border-primary bg-primary text-white' 
                                                : 'border-gray-300 hover:border-primary'
                                            }`}
                                    >
                                        {variant.size || variant.name || 'Default'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Add to Cart Button - updated with transparent border */}
                    <div className="border-4 border-gray-200 bg-white rounded-lg p-4 shadow-md">
                        <button
                            onClick={handleAddToCart}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-md transition-colors w-full flex items-center justify-center border-2 border-red-800"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Add to Cart
                        </button>
                    </div>

                    {/* Description Section - updated with transparent border */}
                    <div className="border-4 border-gray-200 bg-white rounded-lg p-4 shadow-md">
                        <h3 className="text-lg font-bold mb-3 text-center border-b-2 border-indigo-200 pb-2">Description</h3>
                        <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
                            {formatDescription(description)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Suggested Products Section - updated with transparent border */}
            <section className="mt-12 px-4">
                <div className="border-4 border-gray-200 bg-white p-4 rounded-lg mb-8 text-center shadow-md">
                    <h2 className="text-2xl font-bold text-primary">You May Also Like</h2>
                </div>
                <div className="border-4 border-gray-200 bg-yellow-50 rounded-lg p-6 shadow-md">
                    {/* Pass suggestedProducts instead of trendingProducts */}
                    <TrendingProductsGrid products={suggestedProducts} />
                </div>
            </section>

            {/* Add Reviews Section */}
            <div className="mt-16">
                <ReviewsSection />
            </div>

            <Toaster position="bottom-center" />
        </div>
    );
};

export default ProductPage;