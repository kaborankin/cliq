// components/ProductCarousel.tsx
import React, { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react'; // Import icon for arrows


interface ProductCarouselProps {
    images: string[];
    altText: string;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({ images, altText }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const handlePrev = () => {
        setCurrentIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : images.length - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prevIndex) => (prevIndex < images.length - 1 ? prevIndex + 1 : 0));
    };
  return (
    <div className="relative">
        <div
             className="flex overflow-x-hidden snap-x transition-transform duration-300"
             style={{ transform: `translateX(-${currentIndex * 100}%)` }}
             >
            {images.map((image, index) => (
               <div key={index} className="flex-shrink-0 snap-start w-full h-full relative">
                 <Image
                      src={image}
                      alt={altText}
                      fill
                      style={{ objectFit: "contain" }}
                      className="rounded-md"
                  />
                  </div>
                  ))}

          </div>
      <button
      aria-label="previous image"
          onClick={handlePrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-100 bg-opacity-50 p-1 rounded-full hover:bg-gray-300"
        >
         <ChevronLeft size={20} />
        </button>
        <button
       aria-label="next image"
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-100 bg-opacity-50 p-1 rounded-full hover:bg-gray-300"
        >
        <ChevronRight size={20} />
        </button>
    </div>
  )
}

export default ProductCarousel;