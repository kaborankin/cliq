/*
'use client';

import React, { useEffect, useState, useRef } from 'react';

interface YotpoProductReviewsProps {
  productId: number | string;
  productName: string;
  productUrl: string;
  productImageUrl?: string;
  productPrice: string;
  productCurrency: string;
  productDescription?: string;
}

const YotpoProductReviews: React.FC<YotpoProductReviewsProps> = ({
  productId,
  productName,
  productUrl,
  productImageUrl,
  productPrice,
  productCurrency,
  productDescription
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  // Store all intervals and timeouts to clean them up
  const intervalsRef = useRef<NodeJS.Timeout[]>([]);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Helper to safely set intervals and timeouts
  const safeSetTimeout = (callback: () => void, delay: number) => {
    const timeoutId = setTimeout(callback, delay);
    timeoutsRef.current.push(timeoutId);
    return timeoutId;
  };

  const safeSetInterval = (callback: () => void, delay: number) => {
    const intervalId = setInterval(callback, delay);
    intervalsRef.current.push(intervalId);
    return intervalId;
  };

  // Mark component as client-side rendered - this only runs once
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    // Check if script is already loaded
    const scriptId = 'yotpo-product-reviews-script'; // Use a unique ID if needed
    const existingScript = document.getElementById(scriptId);

    if (!existingScript) {
      const script = document.createElement('script');
      // Use the generic loader script provided by Yotpo
      script.src = "https://cdn-widgetsrepository.yotpo.com/v1/loader/CmsqZkSCJgGpN2DB91TT6Y8CHOQeIv2pBH7FWfa1"; // Replace with your Yotpo App Key
      script.id = scriptId;
      script.async = true;

      script.onload = () => {
        console.log('Yotpo product reviews script loaded');
        initializeProductReviews();
      };

      script.onerror = (error) => {
        console.error('Failed to load Yotpo product reviews script', error);
        setIsLoading(false); // Stop loading on error
      };

      document.head.appendChild(script);
    } else {
      // Script already loaded, initialize widget
      initializeProductReviews();
    }

    function initializeProductReviews() {
      // Wait for yotpo to be available
      let yotpoCheckAttempts = 0;
      const maxAttempts = 15; // Increased attempts
      const checkInterval = 300; // Check every 300ms

      const checkForYotpo = safeSetInterval(() => {
        yotpoCheckAttempts++;

        if ((window as any).yotpo) {
          // Clear the checking interval
          intervalsRef.current.forEach(clearInterval);
          intervalsRef.current = [];

          // Give a bit more time for initialization
          safeSetTimeout(() => {
            try {
              console.log(`Initializing Yotpo widget for product: ${productId}`);
              if (typeof (window as any).yotpo.refreshWidgets === 'function') {
                (window as any).yotpo.refreshWidgets();
              } else if ((window as any).yotpo.widgets?.refreshWidgets) {
                 (window as any).yotpo.widgets.refreshWidgets();
              } else if (typeof (window as any).yotpo.init === 'function') {
                 (window as any).yotpo.init(); // Fallback
              }
              console.log(`Yotpo widget refresh called for product: ${productId}`);
            } catch (error) {
              console.error('Error initializing Yotpo product reviews:', error);
            }

            // Always set to not loading after a delay, even if refresh fails
            safeSetTimeout(() => setIsLoading(false), 500); // Wait 500ms after refresh call

          }, 100); // Wait 100ms before calling refresh

        } else if (yotpoCheckAttempts >= maxAttempts) {
          // Stop checking if max attempts reached
          intervalsRef.current.forEach(clearInterval);
          intervalsRef.current = [];
          console.warn(`Yotpo object not found after ${maxAttempts} attempts.`);
          setIsLoading(false); // Stop loading if Yotpo fails to appear
        }
      }, checkInterval);
    }

    // Clean up function
    return () => {
      // Clear all intervals and timeouts when component unmounts or productId changes
      intervalsRef.current.forEach(clearInterval);
      timeoutsRef.current.forEach(clearTimeout);
      intervalsRef.current = [];
      timeoutsRef.current = [];
    };
  }, [productId, isClient]); // Only re-run if productId or isClient changes

  // Provide TypeScript with Window.yotpo definition
  declare global {
    interface Window {
      yotpo?: {
        refreshWidgets: () => void;
        init?: () => void; // Optional init method
        widgets?: { // Optional nested structure
           refreshWidgets: () => void;
        }
        // Add other Yotpo methods/properties if needed
      };
    }
  }

  return (
    <div className="product-reviews-container my-8">
      {isLoading && (
        <div className="animate-pulse p-4 bg-gray-50 rounded-md my-4">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      )}

      {isClient && (
        <div
          // Keying the widget div by productId might help force re-renders on product change
          key={`yotpo-widget-${productId}`}
          className="yotpo yotpo-main-widget"
          data-product-id={String(productId)} // Ensure productId is a string
          data-name={productName}
          data-url={productUrl}
          data-image-url={productImageUrl || ''}
          data-price={productPrice}
          data-currency={productCurrency}
          data-description={productDescription || ''}
          // data-yotpo-element-id={`product-${productId}`} // Optional: Use if needed for specific targeting
        />
      )}
    </div>
  );
};

export default YotpoProductReviews;
*/
