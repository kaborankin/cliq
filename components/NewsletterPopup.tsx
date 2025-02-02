"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { addEmailToNewsletter } from '@/actions/addEmailToNewsletter';

export default function NewsletterPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [hasSubscribed, setHasSubscribed] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState('');
  
  useEffect(() => {
    const hasSeenPopup = localStorage.getItem('hasSeenPopup');
    if (!hasSeenPopup) {
      const timer = setTimeout(() => setIsOpen(true), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await addEmailToNewsletter(email);
      if (response.success) {
        setHasSubscribed(true);
        setSubscriptionMessage(response.message);
        localStorage.setItem('hasSeenPopup', 'true');
        setTimeout(() => setIsOpen(false), 2000);
      } else {
        setSubscriptionMessage(response.message);
        setTimeout(() => setSubscriptionMessage(''), 3000);
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An error occurred';
      setSubscriptionMessage(errorMessage);
      setTimeout(() => setSubscriptionMessage(''), 3000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        >
          <div className="bg-white rounded-lg p-8 max-w-md w-full relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
            {!hasSubscribed ? (
              <>
                <h2 className="text-2xl font-bold mb-4">Get 10% Off Your First Order</h2>
                <p className="text-gray-600 mb-6">
                  Subscribe to our newsletter and get exclusive offers!
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full p-3 border rounded"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full bg-black text-white py-3 rounded hover:bg-gray-800"
                  >
                    Subscribe Now
                  </button>
                  {subscriptionMessage && <p className="text-red-500 mt-2 text-center">{subscriptionMessage}</p>}
                </form>
              </>
            ) : (
              <div className="text-center py-8">
                <h3 className="text-xl font-bold text-green-600 mb-2">Thank You!</h3>
                <p>{subscriptionMessage}</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}