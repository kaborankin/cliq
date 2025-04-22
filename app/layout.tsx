import { Inter } from 'next/font/google';
import "./globals.css";
import { Metadata } from 'next';
import LayoutWrapper from './LayoutWrapper'; // Changed to default import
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
  },
  // Add structured data for organization
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || '',
  },
  // Add robots settings
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    }
  },
  // Add canonical URL detection
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL || 'https://www.primedep.com',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <CommerceProvider
      storefrontAccessToken={process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN || ''}
      domain={process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || ''}
    >
      <html lang={process.env.NEXT_PUBLIC_DEFAULT_LANG || "en"} suppressHydrationWarning className={inter.variable}>
        <head>
          {/* Trustpilot Script - Should still be beforeInteractive */}
          <Script
            id="trustpilot-script"
            src="//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
            strategy="beforeInteractive"
          />
          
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

          {/* Enhanced Analytics - Add structured data for product pages */}
          <Script
            id="structured-data"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.addEventListener('load', function() {
                  if (window.location.pathname.includes('/products/')) {
                    // Detect product pages and add structured data
                    setTimeout(function() {
                      const productName = document.querySelector('h1')?.innerText;
                      const productPrice = document.querySelector('.text-2xl.font-bold.text-primary')?.innerText.replace('£', '');
                      const productImage = document.querySelector('img[alt="' + (productName || '') + '"]')?.getAttribute('src');
                      
                      if (productName && productPrice && productImage) {
                        const productSchema = {
                          "@context": "https://schema.org/",
                          "@type": "Product",
                          "name": productName,
                          "image": productImage,
                          "description": document.querySelector('.prose .body-text')?.innerText || "",
                          "offers": {
                            "@type": "Offer",
                            "url": window.location.href,
                            "priceCurrency": "GBP",
                            "price": productPrice,
                            "availability": "https://schema.org/InStock"
                          }
                        };
                        
                        const script = document.createElement('script');
                        script.type = 'application/ld+json';
                        script.text = JSON.stringify(productSchema);
                        document.head.appendChild(script);
                      }
                    }, 1000);
                  }
                });
              `,
            }}
          />

          {/* Enhanced ecommerce tracking for GTM */}
          <Script
            id="gtm-ecommerce"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                // Set up enhanced ecommerce tracking
                window.dataLayer = window.dataLayer || [];
                document.addEventListener('DOMContentLoaded', function() {
                  // Track product impressions
                  const trackProductImpressions = function() {
                    const products = document.querySelectorAll('[data-product-id]');
                    if (!products.length) return;
                    
                    const impressions = Array.from(products).map((product, index) => {
                      const id = product.getAttribute('data-product-id');
                      const name = product.getAttribute('data-product-name');
                      const price = product.getAttribute('data-product-price');
                      
                      return {
                        'id': id,
                        'name': name,
                        'price': price,
                        'position': index + 1
                      };
                    });
                    
                    if (impressions.length) {
                      window.dataLayer.push({
                        'event': 'productImpressions',
                        'ecommerce': {
                          'currencyCode': 'GBP',
                          'impressions': impressions
                        }
                      });
                    }
                  };
                  
                  // Call once on page load
                  trackProductImpressions();
                  
                  // Track add to cart events
                  document.body.addEventListener('click', function(e) {
                    // Find closest button that adds to cart
                    const addToCartBtn = e.target.closest('button[data-add-to-cart]');
                    if (!addToCartBtn) return;
                    
                    const product = addToCartBtn.closest('[data-product-id]');
                    if (!product) return;
                    
                    const id = product.getAttribute('data-product-id');
                    const name = product.getAttribute('data-product-name');
                    const price = product.getAttribute('data-product-price');
                    const quantity = addToCartBtn.getAttribute('data-quantity') || 1;
                    
                    if (id && name) {
                      window.dataLayer.push({
                        'event': 'addToCart',
                        'ecommerce': {
                          'currencyCode': 'GBP',
                          'add': {
                            'products': [{
                              'id': id,
                              'name': name,
                              'price': price,
                              'quantity': parseInt(quantity)
                            }]
                          }
                        }
                      });
                    }
                  });
                });
              `,
            }}
          />
          
          {/* Add a meta viewport tag for better mobile handling */}
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
          {/* Preconnect to key domains for faster resource loading */}
          <link rel="preconnect" href="https://cdn.shopify.com" />
          <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
          <link rel="preload" as="font" href="/fonts/Bazinga-Regular.ttf" crossOrigin="anonymous" />
        </head>
        <body className={`${inter.className} overflow-x-hidden`}>
          <LayoutWrapper>
            {children}
            <Toaster />
          </LayoutWrapper>
        </body>
      </html>
    </CommerceProvider>
  );
}