"use client";

import React, { useState, useEffect } from 'react';
import { FaTrash, FaShoppingCart } from 'react-icons/fa';
import Link from 'next/link';
import Image from 'next/image';
import { WishlistItem } from '@/types/WishlistItem';
import { getWishlistItems, removeFromWishlist } from '@/utils/wishlistUtils';
import { useCart } from '@/context/CartContext';

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadWishlist() {
      setIsLoading(true);
      try {
        const items = await getWishlistItems();
        setWishlistItems(items);
      } catch (error) {
        console.error("Error loading wishlist:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadWishlist();

    // Listen for changes to the wishlist
    const handleStorageChange = () => loadWishlist();
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleRemoveFromWishlist = (id: string) => {
    removeFromWishlist(id);
    setWishlistItems(wishlistItems.filter(item => item.id !== id));
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (item.productData) {
      addToCart({
        ...item.productData,
        variant_id: item.productData.variant_id ?? 0,
        price: item.price.replace('£', ''),
      });
      
      // Optional: Show notification or feedback
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">My Wishlist</h1>
      
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <h2 className="text-2xl mb-2">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-6">Add items to your wishlist to save them for later.</p>
          <Link href="/collections" className="bg-primary text-white py-3 px-6 rounded-md hover:bg-primary-dark transition-colors duration-200">
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map(item => (
            <div key={item.id} className="border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200">
              <div className="h-48 bg-gray-200 relative">
                <Link href={`/products/${item.id}`}>
                  <Image 
                    src={item.image} 
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </Link>
                <button 
                  onClick={() => handleRemoveFromWishlist(item.id)}
                  className="absolute top-2 right-2 bg-white rounded-full p-2 shadow hover:bg-gray-100 transition-colors duration-200"
                  aria-label="Remove from wishlist"
                >
                  <FaTrash className="text-gray-500" size={16} />
                </button>
              </div>
              <div className="p-4">
                <Link href={`/products/${item.id}`} className="block">
                  <h2 className="font-bold text-lg mb-1 truncate hover:text-primary">{item.name}</h2>
                </Link>
                <p className="text-lg font-semibold text-primary mb-4">{item.price}</p>
                <div className="grid grid-cols-2 gap-2">
                  <Link href={`/products/${item.id}`} className="bg-primary text-white py-2 text-center rounded-md hover:bg-primary-dark transition-colors duration-200">
                    View Details
                  </Link>
                  <button 
                    onClick={() => handleAddToCart(item)}
                    className="bg-gray-800 text-white py-2 rounded-md hover:bg-gray-700 transition-colors duration-200 flex items-center justify-center"
                  >
                    <FaShoppingCart className="mr-1" size={16} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
