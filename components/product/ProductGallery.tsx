'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

const ProductGallery: React.FC<ProductGalleryProps> = ({ images, alt }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});

  const mainImage = imageError[selectedImage] 
    ? `https://placehold.co/600x400/f87171/4a044e?text=${encodeURIComponent(alt)}`
    : images[selectedImage];

  const handlePrevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="product-gallery">
      {/* Main Image with Navigation Arrows */}
      <div className="main-image-container mb-4 border-2 border-indigo-900 rounded-lg overflow-hidden bg-white p-2 relative">
        <div className="relative aspect-square w-full">
          <Image
            src={mainImage}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain"
            priority
            onError={() => {
              setImageError(prev => ({
                ...prev,
                [selectedImage]: true
              }));
            }}
          />
          
          {/* Only show navigation arrows if there are multiple images */}
          {images.length > 1 && (
            <>
              {/* Left Arrow */}
              <button 
                onClick={handlePrevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-indigo-900 p-2 rounded-full shadow-md z-10 transition-all duration-200 hover:scale-110"
                aria-label="Previous image"
              >
                <FaChevronLeft size={20} />
              </button>
              
              {/* Right Arrow */}
              <button 
                onClick={handleNextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-indigo-900 p-2 rounded-full shadow-md z-10 transition-all duration-200 hover:scale-110"
                aria-label="Next image"
              >
                <FaChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      </div>
      
      {/* Thumbnail Grid - show only if there are multiple images */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`relative border-2 overflow-hidden rounded-md aspect-square
                ${selectedImage === index 
                  ? 'border-emerald-500 ring-2 ring-emerald-500' 
                  : 'border-gray-300 hover:border-emerald-500'}`}
            >
              <Image
                src={imageError[index] 
                  ? `https://placehold.co/100x100/f87171/4a044e?text=${encodeURIComponent(alt)}`
                  : image}
                alt={`${alt} - view ${index + 1}`}
                fill
                sizes="25vw"
                className="object-cover"
                onError={() => {
                  setImageError(prev => ({
                    ...prev,
                    [index]: true
                  }));
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
