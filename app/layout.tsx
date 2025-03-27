import localFont from "next/font/local";
import "./globals.css";
import { Metadata } from 'next';
import { LayoutWrapper } from './LayoutWrapper';
import CommerceProvider from '@/providers/CommerceProvider';
import { Toaster } from "@/components/ui/toaster";
import Script from "next/script";

const neutron = localFont({
  src: [
    { path: "./fonts/Neutron-Regular.ttf", weight: "400" },
    // Add other weights if you have them (e.g., { path: "./fonts/Neutron-Bold.ttf", weight: "700" })
  ],
  variable: '--font-neutron',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Primedep - Trendy and affordable gym wear and accessories for workout, Sport & fashion shop",
  description: "Discover the latest in work-out trends and premium sport accessories at Primedep. Shop stylish apparel, performance gear, and more to enhance your health and performance.",
  keywords: [
    "mens fashion",
    "womens fashion",
    "clothing for women",
    "sport accessories",
    "activewear",
    "mens apparel",
    "ecommerce",
    "kids clothing",
    "premium menswear"
  ],
  openGraph: {
    title: "Primedep - Trendy and affordable gym wear and accessories for workout",
    description: "Explore our curated collection of men and women's clothing and sport accessories. Embrace a perfect blend of style and performance with our premium range.",
    url: "https://www.Primedep.com",
    siteName: "Primedep",
    images: [
      {
        url: "https://www.primedep.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Primedep online shop for gym wear & sports Accessories"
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
      <html lang={process.env.NEXT_PUBLIC_DEFAULT_LANG || "en"} suppressHydrationWarning>
        <head>
          {/* Fix the syntax error in GTM script - remove the erroneous semicolon */}
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-M9FJGWD9');`}
          </Script>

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

          {/* Move Trustpilot script to afterInteractive instead of lazyOnload */}
          <Script
            id="trustpilot-script"
            strategy="afterInteractive"
            src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
          />
        </head>
        <body className={neutron.className}>
          <LayoutWrapper>
            {children}
            <Toaster />
          </LayoutWrapper>
        </body>
      </html>
    </CommerceProvider>
  );
}
