import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  experimental: {
    cacheComponents: true,
  },
  // Default lifetime for every "use cache" query. Next's own default is 15
  // minutes, which rebuilt pages all day and used up Vercel's free compute.
  // Sanity edits now show within a day, or at once after a redeploy.
  cacheLife: {
    default: {
      stale: 60 * 5,
      revalidate: 60 * 60 * 24,
      expire: 60 * 60 * 24 * 365,
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        // Cache self-hosted fonts for 1 year
        source: "/fonts/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  // disableLogger and automaticVercelMonitors removed — deprecated and
  // not supported with Turbopack (Next.js 16 default bundler).
});
