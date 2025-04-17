/*
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ensureYotpoInitialized, isYotpoLoaded } from '@/lib/utils/yotpo';

interface YotpoContextType {
  isScriptLoaded: boolean;
  refreshWidgets: () => void;
}

const YotpoContext = createContext<YotpoContextType | undefined>(undefined);

export const YotpoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Mark component as client-rendered
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    // Check if script is already loaded initially
    if (isYotpoLoaded()) {
      setIsScriptLoaded(true);
      ensureYotpoInitialized(); // Ensure initialization runs even if script was preloaded
      return;
    }

    // Load the Yotpo script if not already present
    const scriptId = 'yotpo-main-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.src = "https://cdn-widgetsrepository.yotpo.com/v1/loader/CmsqZkSCJgGpN2DB91TT6Y8CHOQeIv2pBH7FWfa1"; // Replace with your Yotpo App Key
      script.id = scriptId;
      script.async = true;
      script.onload = () => {
        console.log('Yotpo main script loaded.');
        setIsScriptLoaded(true);
        ensureYotpoInitialized(); // Initialize after script loads
      };
      script.onerror = (error) => {
        console.error('Failed to load Yotpo main script:', error);
        // Handle script load error if needed
      };
      document.head.appendChild(script);
    } else {
      // Script tag exists, assume it might be loading or loaded
      ensureYotpoInitialized(() => {
        setIsScriptLoaded(true); // Mark as loaded once initialization confirms
      });
    }

  }, [isClient]); // Run only once on the client

  const refreshWidgets = useCallback(() => {
    if (isScriptLoaded && typeof window !== 'undefined' && (window as any).yotpo) {
      console.log('Explicitly refreshing Yotpo widgets via provider');
      try {
        if (typeof (window as any).yotpo.refreshWidgets === 'function') {
          (window as any).yotpo.refreshWidgets();
        } else if ((window as any).yotpo.widgets?.refreshWidgets) {
          (window as any).yotpo.widgets.refreshWidgets();
        } else if (typeof (window as any).yotpo.init === 'function') {
           (window as any).yotpo.init(); // Fallback to init if refresh isn't available
        }
      } catch (error) {
        console.error('Error calling Yotpo refreshWidgets:', error);
      }
    } else {
       console.warn('Attempted to refresh Yotpo widgets, but script/object not ready.');
    }
  }, [isScriptLoaded]);

  return (
    <YotpoContext.Provider value={{ isScriptLoaded, refreshWidgets }}>
      {children}
    </YotpoContext.Provider>
  );
};

export const useYotpo = (): YotpoContextType => {
  const context = useContext(YotpoContext);
  if (context === undefined) {
    // Provide default/dummy values if context is not found
    // This prevents errors if YotpoProvider is accidentally removed higher up
    console.warn('useYotpo must be used within a YotpoProvider - returning dummy context');
    return {
      isScriptLoaded: false,
      refreshWidgets: () => { console.warn('YotpoProvider not found, refreshWidgets does nothing.'); }
    };
    // Alternatively, throw an error:
    // throw new Error('useYotpo must be used within a YotpoProvider');
  }
  return context;
};
*/
