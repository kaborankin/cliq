// TrustpilotWidget.tsx

'use client';

import React, { useEffect, useRef, useState } from 'react';

// Define proper types for the Trustpilot API
interface TrustpilotAPI {
  loadFromElement: (element: HTMLElement) => void;
}

// Define proper window interface extension
interface WindowWithTrustpilot extends Window {
  Trustpilot?: TrustpilotAPI;
}

interface Props {
  businessUnitId: string;
  templateId: string;
}

function TrustpilotReviews({ businessUnitId, templateId }: Props) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);
  
  // This ensures we only run client-side code after first render
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Handle Trustpilot script loading only on the client
  useEffect(() => {
    if (!isClient) return;
    
    // Function to load Trustpilot script
    const loadTrustpilotScript = () => {
      // Safe access to window with proper typing
      const win = window as WindowWithTrustpilot;
      if (typeof win.Trustpilot === 'undefined') {
        const existingScript = document.getElementById('trustpilot-script');
        if (!existingScript) {
          const script = document.createElement('script');
          script.id = 'trustpilot-script';
          script.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
          script.async = true;
          document.head.appendChild(script);
        }
      }
    };
    
    // Function to initialize widget
    const initWidget = () => {
      const win = window as WindowWithTrustpilot;
      if (win.Trustpilot && widgetRef.current) {
        win.Trustpilot.loadFromElement(widgetRef.current);
      }
    };
    
    // Load script
    loadTrustpilotScript();
    
    // Initialize widget after a short delay to ensure script loads
    const initTimer = setTimeout(() => {
      initWidget();
      
      // Set an interval to keep trying to initialize if it didn't work the first time
      const interval = setInterval(() => {
        const win = window as WindowWithTrustpilot;
        if (win.Trustpilot) {
          initWidget();
          clearInterval(interval);
        }
      }, 200);
      
      // Clear interval after 10 seconds to prevent infinite attempts
      setTimeout(() => clearInterval(interval), 10000);
    }, 500);
    
    return () => clearTimeout(initTimer);
  }, [isClient]);

  // Consistent rendering between server and client
  return (
    <div 
      ref={widgetRef}
      className="trustpilot-widget" 
      data-locale="en-GB"
      data-template-id={templateId}
      data-businessunit-id={businessUnitId}
      data-style-height="180px"
      data-style-width="100%"
      data-theme="light"
    >
      <a 
        href={`https://www.trustpilot.com/review/${businessUnitId}`}
        target="_blank" 
        rel="noopener noreferrer"
      >
        Trustpilot
      </a>
    </div>
  );
}

export default TrustpilotReviews;