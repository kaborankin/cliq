'use client';
import React, { useState, useCallback, useMemo, useEffect } from "react";
import Image from "next/image";
import { SyncVariant, Product } from "@/types/Product";
import { useCart } from "@/context/CartContext";
import { Toaster, toast } from "react-hot-toast";
import { placeholderImageUrl } from '@/lib/utils/utils';
import TrendingProductsGrid from "@/components/TrendingProductsGrid"; // New import
import { getTrendingProducts } from "@/actions/getTrendingProducts";
import Link from 'next/link'; // Import Link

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
    

    // Remove extra description state and effect; compute description once.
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
  
    useEffect(() => {
      const fetchTrending = async () => {
        const trending = await getTrendingProducts();
        setTrendingProducts(trending);
      };
      fetchTrending();
    }, []);

    // Format description as regular text paragraphs rather than bullet points
    const formatDescription = (description: string | undefined) => {
        if (!description) return <p>No description available</p>;

        // Split description by line breaks or periods
        const paragraphs = description
            .split(/\n|\.|\./)
            .filter(para => para.trim().length > 0)
            .map(para => para.trim());

        return (
            <div className="text-left text-gray-700 space-y-2">
                {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>
        );
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <nav className="mb-8 text-sm">
                <ol className="flex flex-wrap items-center space-x-2">
                    <li><Link href="/" className="text-gray-500 hover:text-primary">Home</Link></li> {/* Use Link */}
                    <li className="text-gray-500">/</li>
                    <li className="text-primary">{product.name}</li>
                </ol>
            </nav>

            {/* Product Main Section */}
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12"> {/* Added mb-12 for spacing */}
                {/* Image Section */}
                
            <div className="w-full flex flex-row px-16 pt-6">
                <div className="h-full w-1/2 mb-12"> {/* Added mb-8 for spacing */}
                    <Image
                        src={imageUrl}
                        alt={`Detailed view of ${productTitle}`}
                        width={2000}
                        height={2000}
                        className="object-cover bg-[#999999] p-2"
                        priority
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = placeholderImageUrl;
                        }}
                    />
                </div>

                {/* Product Info Section */}
                <div className="w-full lg:w-1/2 flex flex-col">
                    <h1 className="text-2xl lg:text-3xl font-bold mb-4">{productTitle}</h1>
                    
                    {/* Price and Quantity */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <p className="text-2xl font-bold text-primary sm:ml-auto"> {/* Added sm:ml-auto */}
                            £{selectedPrice} {selectedVariant?.currency}
                        </p>
                        <div className="flex items-center space-x-4">
                            <label className="font-medium">Quantity:</label>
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

                    {/* Variants/Sizes - Modified to align right */}
                    {product.sync_variants && product.sync_variants.length > 1 && (
                        <div className="mb-6 ml-auto"> {/* Added ml-auto here */}
                            <h3 className="font-semibold mb-2 text-right">Select Size</h3> {/* Added text-right */}
                            <div className="flex flex-wrap gap-2 justify-end"> {/* Added justify-end */}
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

                    {/* Add to Cart Button - Modified to align right */}
                    <button
                        onClick={handleAddToCart}
                        className="py-2 px-4 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors mb-6 flex items-center justify-center max-w-xs ml-auto mt-4"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Add to Cart
                    </button>

                    {/* Description - Modified to align entire box to the right */}
                    <div className="prose max-w-none ml-auto"> {/* Added ml-auto to align to right */}
                        <h3 className="text-lg font-semibold mb-2 text-right">Description</h3>
                        <div className="bg-gray-50 rounded-lg p-4 text-right max-w-md"> {/* Added max-width for better appearance */}
                            {formatDescription(description)}
                        </div>
                    </div>
                </div>
            </div>
            </div>

 {/* Further reduced spacing with negative margin and smaller height */}
 <div 
                        className="trustpilot-widget -mb-4" 
                        data-locale="en-GB" 
                        data-template-id="56278e9abfbbba0bdcd568bc" 
                        data-businessunit-id="67d1655a2aa368cdff2318ea" 
                        data-style-height="180px" 
                        data-style-width="100%" 
                        data-theme="light" 
                        data-stars="1,2,3,4,5" 
                        data-review-languages="en"
                        data-font-family="Lato, Arial, sans-serif"
                      >
                        <a href="https://uk.trustpilot.com/review/primedep.com" target="_blank" rel="noopener">Trustpilot Reviews</a>
                      </div>

            {/* Suggested Products */}
            <section className="mt-12 px-4">
                <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
                <TrendingProductsGrid products={trendingProducts} />
            </section>

            <Toaster position="bottom-center" />
        </div>
    );
};

export default ProductPage;