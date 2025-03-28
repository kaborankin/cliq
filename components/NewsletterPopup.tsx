'use client';

import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { usePathname } from 'next/navigation';

// Constants for localStorage keys
const NEWSLETTER_DISMISSED_KEY = 'primedep-newsletter-dismissed';
const NEWSLETTER_SUBSCRIBED_KEY = 'primedep-newsletter-subscribed';

const NewsletterPopup: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Get current pathname to only show on homepage
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  useEffect(() => {
    // Only proceed if this is the homepage
    if (!isHomePage) return;

    // Check if user has previously dismissed or subscribed
    // Use try-catch to handle any localStorage errors
    try {
      const hasSubscribed = localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) === 'true';
      const hasDismissed = localStorage.getItem(NEWSLETTER_DISMISSED_KEY) === 'true';
      
      // Only show popup if user hasn't subscribed or dismissed it
      if (!hasSubscribed && !hasDismissed) {
        // Show popup after 5 seconds of browsing
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 5000);
        
        return () => clearTimeout(timer);
      }
    } catch (storageError) {
      console.error('LocalStorage error:', storageError);
    }
  }, [isHomePage]);

  const handleClose = () => {
    setIsVisible(false);
    // Remember that user dismissed the popup
    localStorage.setItem(NEWSLETTER_DISMISSED_KEY, 'true');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    
    try {
      // This is a placeholder for actual newsletter subscription API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate successful subscription
      setSuccess('Thank you for subscribing to our newsletter!');
      localStorage.setItem(NEWSLETTER_SUBSCRIBED_KEY, 'true');
      
      // Close popup after 3 seconds
      setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    } catch {
      // Remove the unused parameter completely
      setError('Failed to subscribe. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't render anything if not on homepage
  if (!isHomePage) return null;
  
  // Also don't render if not visible
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="relative p-6">
          <button 
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <FaTimes size={20} />
          </button>
          
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Subscribe to Our Newsletter</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Stay updated with our latest offers, products, and fitness tips.
            </p>
          </div>
          
          {success ? (
            <div className="bg-green-50 dark:bg-green-900 p-4 rounded-md text-green-800 dark:text-green-200 text-center mb-4">
              {success}
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-50 dark:bg-red-900 p-3 rounded-md text-red-800 dark:text-red-200 text-sm mb-4">
                  {error}
                </div>
              )}
              
              <div className="mb-4">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-white py-3 rounded-md hover:bg-primary-dark transition duration-200 disabled:bg-gray-400"
              >
                {isSubmitting ? 'Subscribing...' : 'Subscribe Now'}
              </button>
              
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
                By subscribing you agree to our{' '}
                <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a> and consent to receive updates from our company.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsletterPopup;