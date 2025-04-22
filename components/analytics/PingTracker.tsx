'use client';

import { useState, useEffect } from 'react';
import { FaUsers } from 'react-icons/fa';

interface PingTrackerProps {
  pageId: string;
  showCount?: boolean;
  className?: string;
}

const PingTracker: React.FC<PingTrackerProps> = ({ 
  pageId, 
  showCount = true,
  className = ''
}) => {
  const [activeUsers, setActiveUsers] = useState<number | null>(null);

  useEffect(() => {
    // Skip on server
    if (typeof window === 'undefined') return;

    let isMounted = true;
    const pingInterval = 30000; // 30 seconds
    
    const sendPing = async () => {
      try {
        const response = await fetch('/api/analytics/ping', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pageId,
            timestamp: new Date().toISOString(),
            sessionId: getOrCreateSessionId(),
          }),
        });

        if (!isMounted) return;

        if (response.ok) {
          const data = await response.json();
          setActiveUsers(data.activeUsers);
        }
      } catch (error) {
        console.error('Error sending ping:', error);
      }
    };

    // Generate or retrieve session ID
    const getOrCreateSessionId = () => {
      let sessionId = sessionStorage.getItem('visitor_session_id');
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        sessionStorage.setItem('visitor_session_id', sessionId);
      }
      return sessionId;
    };

    // Send initial ping
    sendPing();

    // Set up interval for regular pings
    const interval = setInterval(sendPing, pingInterval);

    // Clean up
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [pageId]);

  if (!showCount || activeUsers === null) return null;

  return (
    <div className={`inline-flex items-center text-sm text-gray-600 ${className}`}>
      <span className="relative flex h-2 w-2 mr-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
      </span>
      <FaUsers className="mr-1 text-indigo-600" />
      <span>{activeUsers} {activeUsers === 1 ? 'person' : 'people'} viewing</span>
    </div>
  );
};

export default PingTracker;
