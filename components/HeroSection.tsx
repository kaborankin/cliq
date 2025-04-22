"use client";

import React from 'react';
import Image, { ImageProps } from "next/image";
import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from 'react';
import { FaCircle } from 'react-icons/fa';

// Extract motion components to reduce bundle size
const MotionDiv = motion.div;
const MotionLink = motion.a;

// Define carousel images with specific text content and color themes
const carouselSlides = [
  {
    desktop: "/images/retro-bg.png",
    mobile: "/images/retro-bg-mobile.png",
    alt: "Retro gaming cartridges background",
    title: "Catch the Classics.\nPlay the Legends.",
    subtitle: "Explore our collection of authentic retro game cartridges and nostalgic tech gear.",
    colors: {
      title: "text-white",
      subtitle: "text-yellow-200",
      buttonBg: "bg-accent hover:bg-pink-700",
      buttonText: "text-accent-foreground"
    }
  },
  {
    desktop: "/images/hero-2.png",
    mobile: "/images/hero-2-mobile.png",
    alt: "Classic consoles collection",
    title: "Revive the Adventure.",
    subtitle: "Discover our curated collection of iconic games that defined generations of gamers.",
    colors: {
      title: "text-emerald-300",
      subtitle: "text-blue-200",
      buttonBg: "bg-emerald-600 hover:bg-emerald-700",
      buttonText: "text-white"
    }
  }
];

export default function HeroSection() {
  const [isMobile, setIsMobile] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Function to go to next slide
  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  }, []);

  // Set up auto-rotation
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 7000); // Change slide every 7 seconds

    return () => clearInterval(timer);
  }, [nextSlide]);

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

  // Generate image props for current slide
  const getImageProps = (index: number): ImageProps => ({
    src: isMobile ? carouselSlides[index].mobile : carouselSlides[index].desktop,
    fill: true,
    style: { objectFit: "cover" as const },
    quality: 70,
    placeholder: "blur",
    blurDataURL: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAABGdBTUEAALGPC/xhBQAAAAlwSFlzAAAOxAAADsQBlSsOGwAAABNJREFUCNclysisgEAIADH/c5R5f+goCEARn4erAAAAAElFTkSuQmCC",
    priority: index === 0,
    alt: carouselSlides[index].alt,
    sizes: "(max-width: 768px) 100vw, 100vw",
    loading: index === 0 ? "eager" : "lazy",
  });

  // Get current slide data
  const currentSlideData = carouselSlides[currentSlide];

  return (
    <section className="relative h-screen bg-yellow-100 overflow-hidden">
      {/* Carousel Images */}
      {carouselSlides.map((slide, index) => (
        <MotionDiv
          key={index}
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: currentSlide === index ? 1 : 0,
            zIndex: currentSlide === index ? 1 : 0
          }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <Image {...getImageProps(index)} alt={slide.alt} />
          <div className="absolute inset-0 bg-black/50" />
        </MotionDiv>
      ))}

      {/* Slide Indicators */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
        {carouselSlides.map((_, index) => (
            <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`p-1 rounded-full transition-colors ${
              currentSlide === index ? 'text-blue-800' : 'text-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
            >
            <FaCircle size={index === currentSlide ? 12 : 8} />
            </button>
        ))}
      </div>

      {/* Content that changes with slides */}
      <MotionDiv
        key={`content-${currentSlide}`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center justify-center h-full text-center p-8 pt-20"
      >
        <h1 
          className={`text-4xl md:text-6xl font-bold mb-6 text-shadow-lg shadow-indigo-900/50 ${currentSlideData.colors.title}`} 
          style={{ fontFamily: "'Press Start 2P', cursive" }}
        >
          {currentSlideData.title.split('\n').map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < currentSlideData.title.split('\n').length - 1 && <br />}
            </React.Fragment>
          ))}
        </h1>

        <p 
          className={`text-xl md:text-2xl mb-10 max-w-2xl ${currentSlideData.colors.subtitle}`} 
          style={{ fontFamily: "'VT323', monospace" }}
        >
          {currentSlideData.subtitle}
        </p>

        <MotionLink
          href="/collections"
          whileHover={{ scale: 1.05, boxShadow: "0px 0px 15px rgba(236, 72, 153, 0.7)" }}
          whileTap={{ scale: 0.95 }}
          className={`btn-pixel ${currentSlideData.colors.buttonBg} ${currentSlideData.colors.buttonText} text-lg px-10 py-4`}
        >
          Shop Now
        </MotionLink>
      </MotionDiv>
    </section>
  );
}
