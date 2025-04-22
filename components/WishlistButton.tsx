"use client";

import React, { useState, useEffect } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
// Correct the import path assuming the file is in the context directory
import { useWishlist } from '../context/WishlistContext'; // Corrected path

// Define props for the WishlistButton
interface WishlistButtonProps {
  productId: number | string; // Accept number or string ID
  className?: string;
}

// Update component signature to accept props
const WishlistButton: React.FC<WishlistButtonProps> = ({ productId, className = '' }) => {
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    // Check if the current product ID is in the wishlist
    setIsInWishlist(wishlist.some(item => String(item.id) === String(productId)));
  }, [wishlist, productId]);

  const handleToggleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // Prevent link navigation if inside a Link
    e.stopPropagation(); // Stop event bubbling

    if (isInWishlist) {
      removeFromWishlist(String(productId)); // Use string ID for consistency
    } else {
      // You might need to fetch product details here if addToWishlist needs more than just the ID
      // For now, assuming addToWishlist can handle just the ID or you adapt it
      addToWishlist({ id: String(productId) /*, other necessary product details */ });
    }
  };

  return (
    <button
      onClick={handleToggleWishlist}
      className={`p-2 rounded-full transition-colors duration-200 ${
        isInWishlist
          ? 'bg-pink-100 text-pink-500 hover:bg-pink-200'
          : 'bg-gray-100 bg-opacity-70 text-gray-600 hover:bg-gray-200 hover:text-pink-500'
      } ${className}`}
      aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      {isInWishlist ? <FaHeart size={18} /> : <FaRegHeart size={18} />}
    </button>
  );
};

export default WishlistButton;
