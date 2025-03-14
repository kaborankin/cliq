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
    ]
  },
  experimental: {
    optimizeCss: true,
  }
};

module.exports = nextConfig;
