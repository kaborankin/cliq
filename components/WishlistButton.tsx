"use client";

import React, { useState, useEffect, useRef } from 'react';
import { FaHeart } from 'react-icons/fa';
import Link from 'next/link';
import Image from 'next/image'; // Re-adding for product thumbnail images
import { WishlistItem } from '@/types/WishlistItem';
import { getWishlistItems } from '@/utils/wishlistUtils';

interface WishlistButtonProps {
  className?: string;
}

const WishlistButton: React.FC<WishlistButtonProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  // Load wishlist items
  const loadWishlistItems = async () => {
    if (typeof window === 'undefined') return;
    
    setIsLoading(true);
    try {
      // Get stored IDs to update count immediately
      const storedWishlist = localStorage.getItem('wishlist') || '[]';
      const wishlistIds = JSON.parse(storedWishlist);
      setWishlistCount(wishlistIds.length);
      
      // Fetch full product details
      const items = await getWishlistItems();
      setWishlistItems(items);
    } catch (error) {
      console.error("Error loading wishlist:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize
  useEffect(() => {
    loadWishlistItems();
    
    // Add event listener to reload wishlist when localStorage changes
    window.addEventListener('storage', loadWishlistItems);
    
    return () => {
      window.removeEventListener('storage', loadWishlistItems);
    };
  }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const togglePopup = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative" ref={popupRef}>
      <button 
        onClick={togglePopup} 
        className={`relative flex items-center ${className}`}
        aria-label="Wishlist"
      >
        <FaHeart size={24} className="text-gray-800 dark:text-white" />
        {wishlistCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
            {wishlistCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-md shadow-lg z-50 p-4">
          <h3 className="text-lg font-semibold mb-2">My Wishlist</h3>
          <div className="max-h-60 overflow-y-auto">
            {isLoading ? (
              <p className="text-gray-500 text-center py-4">Loading wishlist items...</p>
            ) : wishlistItems.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Your wishlist is empty</p>
            ) : (
              wishlistItems.map((item) => (
                <div key={item.id} className="flex items-center py-2 border-b border-gray-200">
                  <div className="w-12 h-12 bg-gray-200 rounded-md mr-2 relative overflow-hidden">
                    <Image 
                      src={item.image} 
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-300">{item.price}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link href="/wishlist" className="block text-center bg-primary text-white py-2 px-4 rounded mt-4 hover:bg-primary-dark">
            View Wishlist
          </Link>
        </div>
      )}
    </div>
  );
};

export default WishlistButton;
