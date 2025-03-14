import { withSentryConfig } from '@sentry/nextjs';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Printful CDN
      { protocol: 'https', hostname: 'files.cdn.printful.com' },
      // Affiliate links and partner sites
      { protocol: 'https', hostname: 'a.impactradius-go.com' },
      { protocol: 'https', hostname: 'www.800florals.com' },
      { protocol: 'https', hostname: 'imp.pxf.io' },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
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
        hostname: 'cdn.shopify.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images-api.printify.com',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    optimizeCss: true,
    turbo: {}, // Enable Turbopack with an empty object
  },
  // Remove custom Webpack configuration
  // webpack: (config, { isServer }) => {
  //   config.watchOptions = {
  //     poll: 1000,
  //     aggregateTimeout: 300,
  //   };
  //   return config;
  // },
};

export default withSentryConfig(nextConfig, {
  org: "cliqsaver",
  project: "cliqsaver",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  reactComponentAnnotation: {
    enabled: true,
  },
  tunnelRoute: "/monitoring",
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: true,
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
});