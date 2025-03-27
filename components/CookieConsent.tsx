"use client";

import React from 'react';
import { useAcceptCookies } from '@/lib/useAcceptCookies';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion'; // Add framer-motion import

const CookieConsent: React.FC = () => {
    const { acceptedCookies, acceptCookies, rejectCookies } = useAcceptCookies();

    if (acceptedCookies !== undefined) {
        return null; // Don't render if cookies have already been accepted or rejected
    }

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 bg-black/50"
            >
                <div className="bg-white dark:bg-gray-700 rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
                    <h2 className="text-lg font-semibold mb-4 text-center text-gray-800 dark:text-white">
                        We value your privacy
                    </h2>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                        We use cookies and other technologies to personalize your experience, perform marketing, 
                        and collect analytics. Learn more in our <Link href="/privacy" className="text-primary hover:underline">
                        Privacy Policy</Link>.
                    </p>
                    <div className="flex flex-col items-stretch space-y-2">
                        <button
                            onClick={acceptCookies}
                            className="bg-primary text-white py-2 rounded hover:bg-primary-dark transition-colors"
                        >
                            Accept
                        </button>
                        <button
                            onClick={rejectCookies}
                            className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 py-2 rounded hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                        >
                            Decline
                        </button>
                        <Link href="/preferences" className="text-center text-sm text-primary hover:underline block">
                            Manage preferences
                        </Link>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default CookieConsent;