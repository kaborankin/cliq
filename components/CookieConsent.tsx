'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const COOKIE_CONSENT_KEY = 'primedep-cookie-consent';

// Define a proper type for dataLayer items
interface DataLayerItem {
  event: string;
  [key: string]: unknown;
}

// Define a type for window with dataLayer
type WindowWithDataLayer = Window & {
  dataLayer?: DataLayerItem[];
};

const CookieConsent: React.FC = () => {
  const [showConsent, setShowConsent] = useState(false);
  
  // Initialize state on component mount, not during SSR
  useEffect(() => {
    // Short timeout to ensure localStorage is available
    const timer = setTimeout(() => {
      try {
        // Get the consent value directly from localStorage
        const consentValue = localStorage.getItem(COOKIE_CONSENT_KEY);
        console.log('Cookie consent value:', consentValue);
        
        // Show banner only if consent value doesn't exist
        setShowConsent(consentValue === null);
      } catch (storageError) {
        console.error('LocalStorage error:', storageError);
        // If localStorage access fails, show the banner anyway
        setShowConsent(true);
      }
    }, 500); // Short delay to ensure DOM is ready
    
    return () => clearTimeout(timer);
  }, []);

  const acceptCookies = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
      setShowConsent(false);
      
      // Use type assertion to avoid Window interface issues
      if (typeof window !== 'undefined') {
        const win = window as WindowWithDataLayer;
        if (win.dataLayer) {
          win.dataLayer.push({ event: 'cookie_consent_accepted' });
        }
      }
    } catch (storageError) {
      console.error('LocalStorage error during accept:', storageError);
      setShowConsent(false);
    }
  };

  const rejectCookies = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'rejected');
      setShowConsent(false);
      
      // Use type assertion to avoid Window interface issues
      if (typeof window !== 'undefined') {
        const win = window as WindowWithDataLayer;
        if (win.dataLayer) {
          win.dataLayer.push({ event: 'cookie_consent_rejected' });
        }
      }
    } catch (storageError) {
      console.error('LocalStorage error during reject:', storageError);
      setShowConsent(false);
    }
  };

  // If not showing consent, return null (don't render anything)
  if (!showConsent) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 flex items-center justify-center p-4 z-[10000]"
      style={{
        // Ensure visibility over other elements
        zIndex: 10000,
        // Add backdrop to make it more visible
        backdropFilter: 'blur(5px)',
        WebkitBackdropFilter: 'blur(5px)'
      }}
    >
      <div className="bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 rounded-lg max-w-4xl w-full mx-auto overflow-hidden">
        <div className="p-5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-sm text-indigo-900 dark:text-indigo-200 flex-1">
              <p>
                We use cookies to enhance your experience on our website. By continuing to browse, you agree to our{' '}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link href="/terms" className="text-primary hover:underline">
                  Terms of Use
                </Link>
                .
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={acceptCookies}
                className="bg-primary text-black px-4 py-2 rounded-md hover:bg-gray-300 transition duration-200 min-w-24"
              >
                Accept
              </button>
              <button
                onClick={rejectCookies}
                className="bg-gray-200 text-indigo-900 px-4 py-2 rounded-md hover:bg-gray-300 transition duration-200 min-w-24"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;