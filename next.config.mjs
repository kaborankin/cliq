/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Allow SVG images
    dangerouslyAllowSVG: true,
    // Specify allowed remote domains for images
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        port: '',
        pathname: '/s/files/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co', // Add placehold.co here
        port: '',
        pathname: '/**', // Allow any path from placehold.co
      },
      // Add other domains if needed, e.g., for Printful or other sources
      // {
      //   protocol: 'https',
      //   hostname: 'files.cdn.printful.com',
      //   port: '',
      //   pathname: '/**',
      // },
    ],
  },
  // Add any other configurations you might have
  // For example, experimental features:
  // experimental: {
  //   serverActions: true, // If using server actions
  // },
};

export default nextConfig;
