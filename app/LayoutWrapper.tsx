'use client';

import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Providers } from "./providers";
import clsx from "clsx";
import AnnouncementBar from '@/components/AnnouncementBar';
import ChatWidget from '@/components/ChatWidget';
import CookieConsent from '@/components/CookieConsent';
import { CartProvider } from '@/context/CartContext';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from "@vercel/analytics/react";
import React from 'react';

interface LayoutWrapperProps {
  children: React.ReactNode;
  workSans: { variable: string };
}

export function LayoutWrapper({ children, workSans }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;

  return (
    
      <html lang={process.env.NEXT_PUBLIC_DEFAULT_LANG || "en"} suppressHydrationWarning>
        <head>
          {/* Fix the syntax error in GTM script - remove the erroneous semicolon */}
          <Script id="gtm-init" strategy="afterInteractive">{`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-M9FJGWD9');
          `}</Script>

          {/* Google Analytics - Define gtag function */}
          <Script
            id="ga-init"
            strategy="afterInteractive"
            src="https://www.googletagmanager.com/gtag/js?id=G-WZKL2V9SL3"
          />
          <Script
            id="ga-setup"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-WZKL2V9SL3');
              `,
            }}
          />

          {/* Delay the conversion event script - with safety check */}
          <Script
            id="conversion-event"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
              setTimeout(function() {
                if (typeof gtag === 'function') {
                  gtag('event', 'conversion_event_add_to_cart', {
                    // <event_parameters>
                  });
                } else {
                  console.warn('gtag function not available for conversion tracking');
                  // Fallback method using dataLayer directly
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({
                    'event': 'conversion_event_add_to_cart',
                    // <event_parameters>
                  });
                }
              }, 1000); // Delay by 1 second (adjust as needed)
              `,
            }}
          />

          {/* Move Trustpilot script to lazyOnload */}
          <Script
            id="trustpilot-script"
            strategy="lazyOnload"
            src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
          />
        </head>
        <body className={clsx("min-h-screen bg-background antialiased", workSans.variable)}>
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-M9FJGWD9"
              height="0" width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
          <ErrorBoundary>
            <Suspense fallback={<div>Loading...</div>}>
              {isDashboard ? (
                children
              ) : (
                <Providers themeProps={{ attribute: "class", defaultTheme: "light" }}>
                  <CartProvider>
                    <AnnouncementBar />
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-grow container mx-auto max-w-full px-4" style={{ minHeight: "calc(100vh - 6rem)", paddingTop: "6rem" }}>
                        {children}
                        <SpeedInsights />
                        <Analytics />
                      </main>
                      <ChatWidget />

                      <div className="px-16 py-10 mt-8 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-b border-gray-200 mb-12"> {/* Added mb-12 for spacing */}
                        <div className="max-w-5xl mx-auto">
                          <div className="flex items-center mb-6">
                            <div className="h-10 w-1 bg-primary mr-4"></div>
                            <h2 className="text-3xl font-bold text-gray-800">Customer Reviews</h2>
                          </div>
                          <div className="bg-white rounded-lg shadow-md p-6 mb-4">
                            <div className="flex justify-between items-center mb-4">
                              <p className="text-gray-600 text-sm">Verified by Trustpilot</p>
                              <svg width="100" height="24" viewBox="0 0 100 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M100 12.5C100 19.404 94.404 25 87.5 25C80.596 25 75 19.404 75 12.5C75 5.596 80.596 0 87.5 0C94.404 0 100 5.596 100 12.5Z" fill="#00B67A" />
                                <path d="M87.5 18.51L91.08 20.573L90.267 16.537L93.201 13.682L89.131 13.026L87.5 9.375L85.869 13.026L81.799 13.682L84.733 16.537L83.92 20.573L87.5 18.51Z" fill="white" />
                              </svg>
                            </div>

                            <div className="flex justify-end mt-4">
                              <a
                                href="https://uk.trustpilot.com/review/primedep.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:text-primary-dark text-sm font-medium flex items-center"
                              >
                                View all reviews
                                <svg className="ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                              </a>
                            </div>

                            <div className="text-center mt-4">
                              <p className="text-sm text-gray-500">
                                See what our customers say about their experience shopping with us
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <Footer />
                    </div>
                    <CookieConsent />
                  </CartProvider>
                </Providers>
              )}
            </Suspense>
          </ErrorBoundary>
        </body>
      </html>
    
  );
}