'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

const CheckoutSuccessPage = () => {
  const router = useRouter();

  useEffect(() => {
    if (router) {
      // Redirect to home page after 5 seconds
      const timer = setTimeout(() => {
        router.push('/');
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [router]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 py-12 text-center"
    >
      <motion.h1 
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="text-4xl font-bold mb-8"
      >
        Thank You for Your Purchase!
      </motion.h1>
      <p className="text-gray-600 mb-4">
        Your order has been successfully placed. You will receive a confirmation email shortly.
      </p>
      <p className="text-gray-600">
        You will be redirected to the home page in a few seconds.
      </p>
    </motion.div>
  );
};

export default CheckoutSuccessPage;
