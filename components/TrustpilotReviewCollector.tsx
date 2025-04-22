"use client";

import React, { useEffect, useRef } from 'react';

// Define proper types for the Trustpilot API
interface TrustpilotAPI {
  loadFromElement: (element: HTMLElement) => void;
}

// Define proper window interface extension
interface WindowWithTrustpilot extends Window {
  Trustpilot?: TrustpilotAPI;
}

export default function TrustpilotReviewCollector() {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const win = window as WindowWithTrustpilot;
    // Check if Trustpilot script is loaded and initialize the widget
    if (win.Trustpilot && widgetRef.current) {
      win.Trustpilot.loadFromElement(widgetRef.current);
    } else {
      // Optional: Add a small delay and retry if the script might load slightly after the component mounts
      const timer = setTimeout(() => {
        if (win.Trustpilot && widgetRef.current) {
          win.Trustpilot.loadFromElement(widgetRef.current);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  // The div structure that Trustpilot script looks for
  return (
    <div
      className="fixed top-0 left-0 w-full z-[1050] border-b border-indigo-200"
      style={{
        background: "rgb(255,251,235)", // matches --background-start-rgb
        minHeight: "52px"
      }}
    >
      <div className="container mx-auto">
        <div
          ref={widgetRef}
          className="trustpilot-widget"
          data-locale="en-GB"
          data-template-id="56278e9abfbbba0bdcd568bc"
          data-businessunit-id="67d1655a2aa368cdff2318ea"
          data-style-height="52px"
          data-style-width="100%"
        >
          {/* This anchor is the placeholder Trustpilot script looks for */}
          <a href="https://uk.trustpilot.com/review/primedep.com" target="_blank" rel="noopener noreferrer">
            Trustpilot
          </a>
        </div>
      </div>
    </div>
  );
}
