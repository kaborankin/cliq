"use client";
import Image, { ImageProps } from "next/image";
import { motion } from "framer-motion";
import { useState, useEffect } from 'react';

export default function HeroSection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768); // Adjust breakpoint as needed
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Remove event listener on cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const imageProps: ImageProps = {
    src: isMobile ? "/img1-mobile.jpg" : "/img1..jpg",
    fill: true,
    style: { objectFit: "cover" as const }, // Changed to use 'as const' instead of 'as "cover"'
    quality: 75,
    placeholder: "blur",
    blurDataURL: isMobile ? "/img1-mobile-blur.jpg" : "/img1-blur.jpg",
    priority: true,
    alt: "Hero image showing premium gym gear and essentials",
  };

  return (
    <section className="relative h-screen">
      <Image 
        src={imageProps.src}
        fill={imageProps.fill}
        style={imageProps.style}
        quality={imageProps.quality}
        placeholder={imageProps.placeholder}
        blurDataURL={imageProps.blurDataURL}
        priority={imageProps.priority}
        alt={imageProps.alt}
      />
      <div className="absolute inset-0 bg-black/30" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 p-8 pt-32 text-left max-w-4xl mx-auto"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Premium <br /> workout gear and <br /> gym accessories
        </h1>
        <p className="text-dark blue text-xl font-bold mb-8 max-w-lg">
        Explore Bestsellers    </p>
        
        <motion.a
          href="/collections"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-block bg-white text-black font-semibold py-3 px-8 rounded-full hover:bg-gray-100 transition duration-300"
        >
          &#x271A; {/* Plus Sign */}
        </motion.a>
      </motion.div>
    </section>
  );
}
