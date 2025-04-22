'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'react-hot-toast';

// Define the structure of a wishlist item
// Keep it simple for now, can be expanded later
interface WishlistItem {
  id: string | number; // Use string or number for flexibility
  // Add other relevant details if needed later, e.g., name, thumbnail, price
  name?: string;
  thumbnail?: string;
  price?: string | number;
}

// Define the context type
interface WishlistContextType {
  wishlist: WishlistItem[];
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (productId: string | number) => void;
  isItemInWishlist: (productId: string | number) => boolean;
}

// Create the context with a default value
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

// Define the provider props
interface WishlistProviderProps {
  children: ReactNode;
}

const WISHLIST_STORAGE_KEY = 'primedep-wishlist';

// Create the provider component
export const WishlistProvider: React.FC<WishlistProviderProps> = ({ children }) => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load wishlist from localStorage on initial client-side mount
  useEffect(() => {
    try {
      const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      }
    } catch (error) {
      console.error("Failed to load wishlist from localStorage:", error);
    } finally {
      setIsInitialized(true); // Mark as initialized even if loading fails
    }
  }, []);

  // Save wishlist to localStorage whenever it changes, but only after initialization
  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
      } catch (error) {
        console.error("Failed to save wishlist to localStorage:", error);
      }
    }
  }, [wishlist, isInitialized]);

  const addToWishlist = useCallback((item: WishlistItem) => {
    setWishlist((prevWishlist) => {
      // Check if item already exists (compare by string ID)
      if (prevWishlist.some(existingItem => String(existingItem.id) === String(item.id))) {
        toast.error(`${item.name || 'Item'} is already in your wishlist!`);
        return prevWishlist;
      }
      toast.success(`${item.name || 'Item'} added to wishlist!`);
      return [...prevWishlist, item];
    });
  }, []);

  const removeFromWishlist = useCallback((productId: string | number) => {
    setWishlist((prevWishlist) => {
      const itemToRemove = prevWishlist.find(item => String(item.id) === String(productId));
      if (itemToRemove) {
        toast.success(`${itemToRemove.name || 'Item'} removed from wishlist.`);
      }
      return prevWishlist.filter(item => String(item.id) !== String(productId));
    });
  }, []);

  const isItemInWishlist = useCallback((productId: string | number): boolean => {
    return wishlist.some(item => String(item.id) === String(productId));
  }, [wishlist]);

  // Prevent rendering children until wishlist is loaded from storage
  if (!isInitialized) {
    return null; // Or a loading indicator
  }

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isItemInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

// Create the custom hook to use the context
export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
