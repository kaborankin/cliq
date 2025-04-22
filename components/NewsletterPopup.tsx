'use client';

import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

const NEWSLETTER_STORAGE_KEY = 'newsletter_popup_seen';

export default function NewsletterPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    try {
      // Initialize immediately, with a small delay for UI rendering
      const timer = setTimeout(() => {
        // Get directly from localStorage
        const hasSeenPopup = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
        
        // Show popup faster (5 seconds) for better UX
        if (!hasSeenPopup) {
          console.log('Showing newsletter popup');
          setIsVisible(true);
        } else {
          console.log('Newsletter popup already seen:', hasSeenPopup);
        }
      }, 5000); // 5 seconds delay instead of 15
      
      return () => clearTimeout(timer);
    } catch (error) {
      console.error('Error checking newsletter popup status:', error);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    // Store a flag that user has seen the popup
    try {
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, 'true');
    } catch (error) {
      console.error('Error saving newsletter popup status:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setMessage({ text: 'Please enter a valid email address', type: 'error' });
      return;
    }
    
    setIsSubmitting(true);
    setMessage(null);
    
    try {
      // Your newsletter subscription logic
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      if (response.ok) {
        setMessage({ text: 'Thank you for subscribing!', type: 'success' });
        // Store that user subscribed
        localStorage.setItem(NEWSLETTER_STORAGE_KEY, 'subscribed');
        // Auto close after success
        setTimeout(handleClose, 3000);
      } else {
        const data = await response.json();
        setMessage({ text: data.error || 'Subscription failed. Please try again.', type: 'error' });
      }
    } catch (err) {
      console.error('Failed to subscribe:', err);
      setMessage({ text: 'Subscription failed. Please try again.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[10000]"
         style={{
           backgroundColor: 'rgba(0, 0, 0, 0.6)',
           zIndex: 10000,
           backdropFilter: 'blur(3px)',
           WebkitBackdropFilter: 'blur(3px)'
         }}
         onClick={handleClose}>
      <div 
        className="bg-white dark:bg-gray-800 p-8 max-w-md w-full rounded-lg relative border-4 border-indigo-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          onClick={handleClose}
          aria-label="Close"
        >
          <FaTimes />
        </button>
        
        <h2 className="text-xl font-bold mb-4 text-center" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          Get 10% Off!
        </h2>
        
        <p className="mb-4 text-center text-gray-600 dark:text-gray-300" style={{ fontFamily: "'VT323', monospace" }}>
          Subscribe to our newsletter for exclusive deals, retro gaming news, and special offers!
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Your email address"
              className="input-pixel w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          {message && (
            <div className={`text-sm text-center ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
              {message.text}
            </div>
          )}
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-pixel bg-accent text-accent-foreground hover:bg-pink-700 w-full"
          >
            {isSubmitting ? 'Subscribing...' : 'Subscribe & Save'}
          </button>
          
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            We respect your privacy. Unsubscribe at any time.
          </p>
        </form>
      </div>
    </div>
  );
}