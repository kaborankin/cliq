/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'files.cdn.printful.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's3.printful.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's3-printful.stage.printful.dev',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images-api.printify.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'a.impactradius-go.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.800florals.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'imp.pxf.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        pathname: '/**',
      },
    ],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    optimizeCss: true,
  },
  // Add this section to handle webhook URLs properly
  async headers() {
    return [
      {
        // This header ensures raw bodies are preserved for webhooks
        source: '/api/webhooks/:path*',
        headers: [
          { key: 'Content-Type', value: 'application/json' }
        ],
      },
    ]
  },
  // This prevents redirects that might be causing the 308 status
  trailingSlash: false,
};

module.exports = nextConfig;
