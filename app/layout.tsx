import { Inter } from 'next/font/google';
import "./globals.css";
import { Metadata } from 'next';
import { LayoutWrapper } from './LayoutWrapper';
import CommerceProvider from '@/providers/CommerceProvider';
import { Toaster } from "@/components/ui/toaster";
import Script from "next/script";

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['300', '400', '500', '700'],
});

export const metadata: Metadata = {
  // Update title and description for the retro theme
  title: "Primedep Retro - Catch Classic Game Cartridges & Gear",
  description: "Your portal to techy nostalgia! Shop retro game cartridges, pixel-perfect accessories, and unique collectibles inspired by classic gaming.",
  keywords: [
    "retro gaming",
    "game cartridges",
    "pokemon", // Add relevant keywords
    "nintendo",
    "sega",
    "8-bit",
    "pixel art",
    "collectibles",
    "nostalgia",
    "tech accessories",
    "ecommerce",
  ],
  openGraph: {
    // Update OpenGraph details
    title: "Primedep Retro - Classic Gaming Cartridges & More",
    description: "Relive the classics. Explore our collection of retro game cartridges and nostalgic tech gear.",
    url: "https://www.Primedep.com", // Update if URL changes
    siteName: "Primedep Retro",
    images: [
      {
        url: "https://www.primedep.com/og-retro-image.jpg", // Use a new OG image
        width: 1200,
        height: 630,
        alt: "Primedep Retro - Online shop for classic game cartridges"
      }
    ],
    locale: "en_GB",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <CommerceProvider
      storefrontAccessToken={process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN || ''}
      domain={process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || ''}
    >
      <html lang={process.env.NEXT_PUBLIC_DEFAULT_LANG || "en"} suppressHydrationWarning className={inter.variable}>
        <head>
          {/* GTM and GA Scripts remain the same */}
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-M9FJGWD9');`}
          </Script>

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
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({
                    'event': 'conversion_event_add_to_cart',
                    // <event_parameters>
                  });
                }
              }, 1000);
              `,
            }}
          />
        </head>
        <body className={inter.className}>
          <LayoutWrapper>
            {children}
            <Toaster />
          </LayoutWrapper>
        </body>
      </html>
    </CommerceProvider>
  );
}