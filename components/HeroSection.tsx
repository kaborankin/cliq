"use client";
import Image, { ImageProps } from "next/image";
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';

// Extract motion components to reduce bundle size
const MotionDiv = motion.div;
const MotionLink = motion.a;

export default function HeroSection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Debounce resize events for better performance
    let resizeTimer: NodeJS.Timeout;
    
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setIsMobile(window.innerWidth < 768);
      }, 100);
    };

    // Set initial value
    setIsMobile(window.innerWidth < 768);

    // Add event listener
    window.addEventListener("resize", handleResize, { passive: true });

    // Remove event listener on cleanup
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Optimize image paths and settings
  const imageProps: ImageProps = {
    src: isMobile ? "/img1-mobile.webp" : "/img1.webp", // Use WebP format
    fill: true,
    style: { objectFit: "cover" as const },
    quality: 60, // Reduced quality for faster load
    placeholder: "blur",
    blurDataURL: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect width='400' height='300' fill='%23CCCCCC'/%3E%3C/svg%3E",
    priority: true,
    alt: "Premium gym gear and accessories",
    sizes: "(max-width: 768px) 100vw, 100vw", // Optimize responsive loading
    loading: "eager",
  };

  return (
    <section className="relative h-screen">
      <Image {...imageProps} alt="Premium gym gear and accessories" />
      <div className="absolute inset-0 bg-black/30" />
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} // Reduced animation time
        className="relative z-10 p-8 pt-32 text-left max-w-4xl mx-auto"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Premium <br /> workout gear and <br /> gym accessories
        </h1>
        <p className="text-xl font-bold mb-8 max-w-lg text-white">
          Explore Bestsellers
        </p>
        
        <MotionLink
          href="/collections"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-block bg-white text-black font-semibold py-3 px-8 rounded-full hover:bg-gray-100 transition duration-300"
        >
          &#x271A;
        </MotionLink>
      </MotionDiv>
    </section>
  );
}
