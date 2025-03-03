'use client';
import React, { useState, useCallback, useMemo, useEffect } from "react";
import Image from "next/image";
import { SyncVariant, Product } from "@/types/Product";
import { useCart } from "@/context/CartContext";
import { Toaster, toast } from "react-hot-toast";
import { placeholderImageUrl } from '@/lib/utils/utils';
import { ReviewSection } from "@/components/ReviewSection";
import TrendingProductsGrid from "@/components/TrendingProductsGrid"; // New import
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

    return (
        <div className="relative">
            <div className="w-full flex flex-row px-16 pt-6">
                <div className="h-full w-1/2">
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
                <div className="w-1/2 text-left pl-24">
                    <h1 className="text-2xl lg:text-3xl font-semibold">{productTitle}</h1>
                    <div className="flex mt-4 items-center justify-between">
                        <p className="text-xl font-medium">
                            £{selectedPrice} {selectedVariant?.currency}
                        </p>
                        <div className="flex flex-col items-end">
                            <div className="mt-4 flex items-center">
                                <label className="font-semibold text-lg mr-2">Quantity:</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="99"
                                    value={quantity}
                                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                                    className="w-16 text-lg border border-background focus:outline-none enabled:hover:border-sky-400 enabled:hover:border text-center"
                                />
                            </div>
                            <button
                                onClick={handleAddToCart}
                                className="mt-4 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
                            >
                                Add To Cart
                            </button>
                        </div>
                    </div>
                    {product.sync_variants && product.sync_variants.length > 1 && (
                        <div className="mt-4">
                            <p className="font-semibold text-md">Sizes:</p>
                            <div className="flex mt-1 items-center space-x-2">
                                {product.sync_variants.map((variant: SyncVariant) => (
                                    <button
                                        key={variant.external_id}
                                        className={`font-semibold text-lg border m-0 px-5 py-1 rounded-xl ${
                                            variant.external_id === selectedVariant?.external_id
                                                ? 'bg-primary text-white'
                                                : 'border-gray-300'
                                        }`}
                                        onClick={() => handleVariantChange(variant)}
                                    >
                                        {variant.size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="mt-4 flex flex-col">
                        <label className="font-semibold text-lg mr-2">Description</label>
                        <div
                            className="w-full focus:outline-none overflow-visible whitespace-pre-line"
                            style={{ border: "none" }}
                        >
                            {description}
                        </div>
                    </div>
                </div>
            </div>
            <div className="px-16 pb-6">
                <ReviewSection productId={Number(product.id)} />
            </div>
            {/* Added suggested products heading and grid */}
            <div className="px-16 pb-6">
                <h2 className="text-2xl font-semibold mb-4">Suggested Products</h2>                <TrendingProductsGrid products={trendingProducts} />
            </div>
            <Toaster />
        </div>
    );
};

export default ProductPage;