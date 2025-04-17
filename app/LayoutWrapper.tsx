'use client';

import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Providers } from "./providers";
import AnnouncementBar from '@/components/AnnouncementBar';
import ChatWidget from '@/components/ChatWidget';
import CookieConsent from '@/components/CookieConsent';
import NewsletterPopup from '@/components/NewsletterPopup';
// import { CartProvider } from '@/context/CartContext'; // Removed unused import
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from "@vercel/analytics/react";
import React from 'react';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;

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
      <ErrorBoundary>
        <Suspense fallback={<div>Loading...</div>}>
          {isDashboard ? (
            children
          ) : (
            <Providers themeProps={{ attribute: "class", defaultTheme: "light" }}>
              {/* IMPORTANT: Remove nested CartProvider from here - will use the one in providers */}
              <AnnouncementBar />
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-grow container mx-auto max-w-full px-4" style={{ minHeight: "calc(100vh - 6rem)", paddingTop: "6rem" }}>
                  {children}
                  <SpeedInsights />
                  <Analytics />
                </main>
                <ChatWidget />
                <Footer />
              </div>
              <CookieConsent />
              <NewsletterPopup />
            </Providers>
          )}
        </Suspense>
      </ErrorBoundary>
    </>
  );
}