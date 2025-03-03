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
import { SessionProvider } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from "@vercel/analytics/react";

interface LayoutWrapperProps {
  children: React.ReactNode;
  workSans: { variable: string };
}

export function LayoutWrapper({ children, workSans }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;
  
  return (
    <SessionProvider>
      <html lang={process.env.NEXT_PUBLIC_DEFAULT_LANG || "en"} suppressHydrationWarning>
        <head>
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
            src="https://www.googletagmanager.com/gtag/js?id=G-YOUR_MEASUREMENT_ID"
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
                      <main className="flex-grow container mx-auto max-w-full px-4" style={{minHeight: "calc(100vh - 6rem)", paddingTop: "6rem"}}>
                        {children}
                        <SpeedInsights />
                        <Analytics />
                      </main>
                      <ChatWidget />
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
    </SessionProvider>
  );
}