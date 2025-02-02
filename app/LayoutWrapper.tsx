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
import { Analytics } from "@vercel/analytics/react"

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
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
              `
            }}
          />
        </head>
        <body className={clsx("min-h-screen bg-background font-sans antialiased", workSans.variable)}>
             <ErrorBoundary>
              <Suspense fallback={<div>Loading...</div>}>
                  {isDashboard ? (
                     children
                    ) : (
                    <Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
                    <CartProvider>
                         <AnnouncementBar />
                          <div className="flex flex-col min-h-screen">
                              <Navbar />
                            <main className="flex-grow container mx-auto max-w-full px-4" style={{minHeight: 'calc(100vh - 6rem)', paddingTop: '6rem'}}>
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