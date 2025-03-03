"use client";

import React, { useState, useEffect } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';

interface WishlistProps {
  productId: string | number;
}

const Wishlist: React.FC<WishlistProps> = ({ productId }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    // Load wishlist status from local storage (or database)
    const storedWishlist = localStorage.getItem('wishlist') || '[]';
    const wishlist = JSON.parse(storedWishlist);
    setIsWishlisted(wishlist.includes(String(productId))); // Convert productId to string for comparison
  }, [productId]);

  const toggleWishlist = () => {
    setIsWishlisted((prev) => {
      const newWishlisted = !prev;
      // Update wishlist in local storage (or database)
      const storedWishlist = localStorage.getItem('wishlist') || '[]';
      const wishlist = JSON.parse(storedWishlist);

      let updatedWishlist;
      if (newWishlisted) {
        updatedWishlist = [...wishlist, String(productId)]; // Convert productId to string
      } else {
        updatedWishlist = wishlist.filter((id: string) => id !== String(productId)); // Convert productId to string
      }

      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      return newWishlisted;
    });
  };

  return (
    <button
      onClick={toggleWishlist}
      className="p-2 rounded-full focus:outline-none"
    >
      {isWishlisted ? (
        <FaHeart fill="red" size={20} />
      ) : (
        <FaRegHeart size={20} />
      )}
    </button>
  );
};

export default Wishlist;
