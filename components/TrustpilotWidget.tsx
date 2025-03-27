// TrustpilotWidget.tsx

'use client';
import React, { useEffect, useRef } from 'react';

// Define Trustpilot interface
interface TrustpilotAPI {
  loadFromElement: (element: HTMLElement) => void;
}

// Use type augmentation without directly modifying Window interface
type WindowWithTrustpilot = Window & typeof globalThis & {
  Trustpilot?: TrustpilotAPI;
};

interface Props {
  businessUnitId: string;
  templateId: string;
}

function TrustpilotReviews({ businessUnitId, templateId }: Props) {
  const widgetRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Cast window to our augmented type
    const win = window as WindowWithTrustpilot;
    
    // Check for Trustpilot global object
    if (typeof win.Trustpilot === 'undefined') {
      // Only load the script if it's not already loaded
      const existingScript = document.getElementById('trustpilot-script');
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = 'trustpilot-script';
        script.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    // Initialize Trustpilot widget when the script is available
    const tryInitWidget = () => {
      if (win.Trustpilot && widgetRef.current) {
        win.Trustpilot.loadFromElement(widgetRef.current);
        return true;
      }
      return false;
    };

    // Try to init immediately (script might already be loaded)
    if (!tryInitWidget()) {
      // If not successful, set an interval to try again
      const interval = setInterval(() => {
        if (tryInitWidget()) {
          clearInterval(interval);
        }
      }, 200);
      
      // Clear interval after 10 seconds to prevent infinite attempts
      setTimeout(() => clearInterval(interval), 10000);
      
      return () => clearInterval(interval);
    }
  }, []);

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