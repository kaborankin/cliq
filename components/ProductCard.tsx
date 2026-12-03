// components/product/ProductCard.tsx
"use client";

import React, { useState, memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/Product';
import { useCart } from '@/context/CartContext';
import { toast } from 'react-hot-toast';
// Remove ProductViewTracker import
// import ProductViewTracker from "./product/ProductViewTracker";
import WishlistButton from "./WishlistButton"; // Import WishlistButton

// Define proper type for dataLayer items
interface DataLayerItem {
  event: string;
  ecommerce?: {
    currencyCode: string;
    add?: {
      products: Array<{
        id: number;
        name: string;
        price: string;
        quantity: number;
        position?: number;
      }>;
    };
    impressions?: Array<{
      id: number;
      name: string;
      price: string;
      position: number;
    }>;
  };
  [key: string]: unknown;
}

// Define as a separate type instead of extending Window
interface WindowWithDataLayer {
  dataLayer?: DataLayerItem[];
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className = "" }) => {
  const [imageError, setImageError] = useState(false);
  const { addToCart } = useCart();
  const router = useRouter();
  const [isImageLoading, setIsImageLoading] = useState(true);

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.external_variant_id && !product.variant_id) {
      router.push('/products/' + (product.external_id || product.id));
      return;
    }
    
    try {
      // Ensure price is always a string before adding to cart
      const priceAsString = typeof product.price === 'number' 
        ? product.price.toFixed(2) 
        : String(product.price || '0.00');
        
      const cartItem = {
        id: Number(product.id),
        name: product.name,
        variant_id: product.variant_id || 0,
        external_variant_id: product.external_variant_id || '',
        quantity: 1,
        price: priceAsString, // Use the string version of the price
        thumbnail: product.thumbnail,
        size: product.size || '',
        provider: product.provider
      };
      
      addToCart(cartItem);
      
      // Properly typed dataLayer push
      if (typeof window !== 'undefined') {
        // Use type assertion to access dataLayer on window
        const dataLayerWindow = window as unknown as WindowWithDataLayer;
        
        // Initialize dataLayer if it doesn't exist
        if (!dataLayerWindow.dataLayer) {
          dataLayerWindow.dataLayer = [];
        }
        
        // Push with proper typing
        dataLayerWindow.dataLayer.push({
          event: 'addToCart',
          ecommerce: {
            currencyCode: 'GBP',
            add: {
              products: [{
                id: Number(product.id),
                name: product.name,
                price: typeof product.price === 'number' ? product.price.toFixed(2) : String(product.price),
                quantity: 1
                // position is not needed since we're not using the index parameter
              }]
            }
          }
        });
      }
      
      toast.success(`Added ${product.name} to cart!`);
      
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  // Format price for display
  const formattedPrice = typeof product.price === 'string' ? 
    parseFloat(product.price).toFixed(2) : 
    product.price.toFixed(2);

  const getPlaceholderUrl = () => {
    // Append .png to request PNG format instead of SVG
    return `https://placehold.co/400x400/059669/FFFFFF.png?text=${encodeURIComponent(product.name)}`;
  };

  return (
    <div 
      className={`product-card group bg-white relative ${className}`} // Added 'relative'
      data-product-id={product.id}
      data-product-name={product.name}
      data-product-price={typeof product.price === 'number' ? product.price.toFixed(2) : product.price}
    >
      {/* Wishlist Button - Moved outside the Link, positioned absolutely */}
      <div className="absolute top-2 right-2 z-10"> 
        <WishlistButton productId={product.id} />
      </div>

      <Link href={`/products/${product.external_id || product.id}`} prefetch={false} className="block w-full h-full">
        <div className="relative h-48 mb-3 overflow-hidden bg-slate-100 border-2 border-indigo-900">
          {/* Show spinner during image load */}
          {isImageLoading && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          
          <Image
            src={imageError ? getPlaceholderUrl() : product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            className={`object-contain transition-transform duration-300 group-hover:scale-110 p-2 
              ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
            onLoad={() => setIsImageLoading(false)}
            onError={() => {
              setIsImageLoading(false);
              setImageError(true);
            }}
          />
          
          {/* REMOVE Product View Tracker */}
          {/* <div className="absolute bottom-1 left-1 bg-white bg-opacity-80 rounded-md px-1 py-0.5">
            <ProductViewTracker 
              productId={product.id} 
              compact={true} 
              className="text-xs"
            />
          </div> */}
        </div>
        
        <h3 className="text-sm font-medium mb-1 text-indigo-900 line-clamp-1" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          {product.name}
        </h3>
        
        <div className="flex justify-between items-center mt-2">
          <p className="text-lg font-bold text-emerald-700" style={{ fontFamily: "'VT323', monospace" }}>
            £{formattedPrice}
          </p>
          
          <button
            onClick={handleAddToCart}
            className="btn-pixel bg-red-600 text-white hover:bg-red-700 px-3 py-1 text-xs"
            data-add-to-cart
            data-quantity="1"
          >
            Add
          </button>
        </div>
      </Link>
    </div>
  );
};

// Use memo to prevent unnecessary re-renders
export default memo(ProductCard);
