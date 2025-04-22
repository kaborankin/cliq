'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react'; // Added useCallback
import { motion } from 'framer-motion';
// Remove unused FaEye import
import { FaUsers } from 'react-icons/fa'; // Removed FaEye

interface ProductViewTrackerProps {
  productId: string | number;
  className?: string;
  compact?: boolean;
}

const ProductViewTracker: React.FC<ProductViewTrackerProps> = ({ productId, className = '', compact = false }) => {
  const [activeViewers, setActiveViewers] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Wrap functions in useCallback to stabilize them for useEffect dependencies
  const fetchViewData = useCallback(async () => {
    if (!productId) return;
    try {
      const response = await fetch(`/api/product-views/${productId}`);
      if (!response.ok) throw new Error('Failed to fetch view data');
      const data = await response.json();
      setActiveViewers(data.activeViewers || 0);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching view data:', error);
      setIsLoading(false);
    }
  }, [productId]); // Add productId dependency

  const sendInitialView = useCallback(async () => {
    if (!productId) return;
    try {
      const response = await fetch(`/api/product-views/${productId}`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to send initial view');
      const data = await response.json();
      setActiveViewers(data.activeViewers || 0);
    } catch (error) {
      console.error('Error sending initial view:', error);
    }
  }, [productId]); // Add productId dependency

  const sendHeartbeat = useCallback(async () => {
    if (!productId) return;
    try {
      await fetch(`/api/product-views/${productId}/heartbeat`, { method: 'POST' });
    } catch (error) {
      console.error('Error sending heartbeat:', error);
      if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
    }
  }, [productId]); // Add productId dependency

  const sendLeaveSignal = useCallback(async () => {
    if (!productId) return;
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(`/api/product-views/${productId}/leave`, new Blob());
      } else {
        await fetch(`/api/product-views/${productId}/leave`, { method: 'POST', keepalive: true });
      }
    } catch (error) {
      console.error('Error sending leave signal:', error);
    }
  }, [productId]); // Add productId dependency

  useEffect(() => {
    if (!productId) return;

    // 1. Send initial view signal and fetch initial data
    sendInitialView().then(fetchViewData);

    // 2. Set up heartbeat interval
    heartbeatIntervalRef.current = setInterval(sendHeartbeat, 30000);

    // 3. Set up polling interval
    pollIntervalRef.current = setInterval(fetchViewData, 60000);

    // 4. Set up cleanup for visibility change and unload
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendLeaveSignal();
        if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        // Clear refs to prevent multiple intervals on visibility restore
        heartbeatIntervalRef.current = null;
        pollIntervalRef.current = null;
      } else {
        // Re-initialize when tab becomes visible again
        sendInitialView().then(fetchViewData);
        if (!heartbeatIntervalRef.current) {
          heartbeatIntervalRef.current = setInterval(sendHeartbeat, 30000);
        }
        if (!pollIntervalRef.current) {
          pollIntervalRef.current = setInterval(fetchViewData, 60000);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', sendLeaveSignal);

    // Cleanup function
    return () => {
      if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', sendLeaveSignal);
      sendLeaveSignal(); // Send leave signal on component unmount
    };
    // Add missing dependencies
  }, [productId, fetchViewData, sendHeartbeat, sendInitialView, sendLeaveSignal]);

  // Don't render if loading or no viewers and compact mode
  if (isLoading || (compact && activeViewers === 0)) return null;

  // Compact version for collections/grid view
  if (compact) {
    return (
      <div className={`flex items-center space-x-1 text-xs ${className}`}>
        <div className="relative">
          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          <motion.div
            className="absolute top-0 left-0 h-2 w-2 bg-green-500 rounded-full"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.8, 0.2, 0.8],
            }}
            transition={{
              duration: 2,
              ease: "easeInOut",
              repeat: Infinity,
            }}
          />
        </div>
        <span className="text-green-600 font-medium">{activeViewers}</span>
        {/* Use FaUsers icon and "shopping" label */}
        <FaUsers className="text-indigo-500 h-3 w-3" />
        <span className="text-indigo-600">shopping</span>
      </div>
    );
  }

  // Full version for product page
  return (
    <div className={`flex flex-col space-y-2 ${className}`}>
      {/* Active Viewers */}
      <div className="flex items-center space-x-2">
        <div className="relative">
          <div className="h-3 w-3 bg-green-500 rounded-full"></div>
          <motion.div
            className="absolute top-0 left-0 h-3 w-3 bg-green-500 rounded-full"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.8, 0.2, 0.8],
            }}
            transition={{
              duration: 2,
              ease: "easeInOut",
              repeat: Infinity,
            }}
          />
        </div>
        {/* Use "viewing" label */}
        <span className="text-sm font-medium text-green-600">
          {activeViewers} {activeViewers === 1 ? 'person' : 'people'} viewing now
        </span>
      </div>
    </div>
  );
};

export default ProductViewTracker;
