"use client";

import Image, { ImageProps } from "next/image"; // Add ImageProps import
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
    if (typeof window !== 'undefined') {
        setIsMobile(window.innerWidth < 768);
        window.addEventListener("resize", handleResize, { passive: true });
    }

    // Remove event listener on cleanup
    return () => {
      clearTimeout(resizeTimer);
       if (typeof window !== 'undefined') {
           window.removeEventListener("resize", handleResize);
       }
    };
  }, []);

  // Update image paths and settings for retro theme
  const imageProps: ImageProps = {
    src: isMobile ? "/images/retro-bg-mobile.png" : "/images/retro-bg.png",
    fill: true,
    style: { objectFit: "cover" as const },
    quality: 70, // Adjust quality as needed
    placeholder: "blur",
    blurDataURL: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAABGdBTUEAALGPC/xhBQAAAAlwSFlzAAAOxAAADsQBlSsOGwAAABNJREFUCNclysisgEAIADH/c5R5f+goCEARn4erAAAAAElFTkSuQmCC", // Simple pixel placeholder
    priority: true,
    alt: "Retro gaming cartridges background", // This meaningful alt prop should satisfy the rule
    sizes: "(max-width: 768px) 100vw, 100vw",
    loading: "eager",
  };

  return (
    <section className="relative h-screen bg-yellow-100">
      {/* Optional: Add a pattern overlay div */}
      {/* <div className="absolute inset-0 gb-grid-pattern opacity-10 z-0" /> */}

      {/* The Image component uses imageProps which includes the alt attribute */}
      <Image {...imageProps} alt={imageProps.alt} />
      {/* Darken overlay for text contrast */}
      <div className="absolute inset-0 bg-black/50" />

      <MotionDiv
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center justify-center h-full text-center p-8 pt-20 text-white"
      >
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-shadow-lg shadow-indigo-900/50" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          Catch the Classics.<br /> Play the Legends.
        </h1>
        <p className="text-xl md:text-2xl mb-10 max-w-2xl text-yellow-200" style={{ fontFamily: "'VT323', monospace" }}>
          Explore our collection of authentic retro game cartridges and nostalgic tech gear.
        </p>

        <MotionLink
          href="/collections"
          whileHover={{ scale: 1.05, boxShadow: "0px 0px 15px rgba(236, 72, 153, 0.7)" }}
          whileTap={{ scale: 0.95 }}
          className="btn-pixel bg-accent text-accent-foreground hover:bg-pink-700 text-lg px-10 py-4"
        >
          Shop Now
        </MotionLink>
      </MotionDiv>
    </section>
  );
}
