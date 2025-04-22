'use client';

import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Providers } from "./providers";
import ChatWidget from '@/components/ChatWidget';
import CookieConsent from '@/components/CookieConsent';
import NewsletterPopup from '@/components/NewsletterPopup';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from "@vercel/analytics/react";
import React from 'react';
import dynamic from 'next/dynamic';
import AnnouncementBar from '@/components/AnnouncementBar';

const DynamicTrustpilotReviewCollector = dynamic(
  () => import('@/components/TrustpilotReviewCollector'),
  { ssr: false }
);

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;

  const trustpilotHeight = 52; // px
  const announcementBarHeight = 36; // px
  const navbarHeight = 44; // px
  const totalOffset = trustpilotHeight + announcementBarHeight + navbarHeight;

  return (
    <>
      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-M9FJGWD9"
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      
      {/* Fixed elements that don't need SessionProvider */}
      <div style={{ position: 'relative', zIndex: 1050 }}>
        <DynamicTrustpilotReviewCollector />
      </div>
      <div style={{ position: 'relative', zIndex: 1045 }}>
        <AnnouncementBar />
      </div>
      
      <ErrorBoundary>
        <Suspense fallback={<div>Loading...</div>}>
          {/* Put all components that use next-auth inside Providers */}
          <Providers themeProps={{ attribute: "class", defaultTheme: "light" }}>
            {/* The Navbar must be inside Providers to use useSession */}
            <div style={{ position: 'relative', zIndex: 1040 }}>
              <Navbar />
            </div>
            
            {isDashboard ? (
              children
            ) : (
              <div className="flex flex-col min-h-screen">
                <main
                  className="flex-grow container mx-auto max-w-full px-4"
                  style={{
                    minHeight: "calc(100vh - 6rem)",
                    paddingTop: `calc(${totalOffset}px)`,
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  {children}
                  <SpeedInsights />
                  <Analytics />
                </main>
                <ChatWidget />
                <Footer />
              </div>
            )}
          </Providers>
        </Suspense>
      </ErrorBoundary>

      {/* Move outside of ErrorBoundary and Suspense for direct rendering */}
      <CookieConsent />
      <NewsletterPopup />
    </>
  );
}

export default LayoutWrapper;