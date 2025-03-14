import localFont from "next/font/local";
import "./globals.css";
import { Metadata } from 'next';
import { LayoutWrapper } from './LayoutWrapper';
import { CommerceProvider } from '@/providers/CommerceProvider';
import { Toaster } from "@/components/ui/toaster";

const neutron = localFont({
  src: [
    { path: "./fonts/Neutron-Regular.ttf", weight: "400" }, // Adjust path and weight as needed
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
      <LayoutWrapper workSans={neutron}>
        {children}
        <Toaster />
      </LayoutWrapper>
    </CommerceProvider>
  );
}
