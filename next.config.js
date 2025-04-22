/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Replace deprecated 'domains' with 'remotePatterns'
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
    formats: ['image/webp'], // Prefer WebP format for better compression
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048], // Optimize responsive image sizes
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384], 
  },
  // Fix the experimental section - serverActions configuration
  experimental: {
    serverActions: {
      // Instead of just 'true', use an object as required
      allowedOrigins: ["localhost:3000", process.env.NEXT_PUBLIC_APP_URL],
      bodySizeLimit: '2mb', // Limit request size to prevent abuse
    },
  },
  // Add security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  // Optimize output for production
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  }
};

module.exports = nextConfig;
