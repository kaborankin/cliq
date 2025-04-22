'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CancelPage() {
  const router = useRouter();

  useEffect(() => {
    // Optionally clear the cart when user cancels
    // clearCart();
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-12 flex flex-col items-center">
      <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg p-8 max-w-lg w-full mx-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Order Cancelled
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Your order has been cancelled and no payment has been processed.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => router.push('/collections')}
              className="w-full bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark transition-colors"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => router.push('/collections')}
              className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white py-2 px-4 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Return to Shop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
