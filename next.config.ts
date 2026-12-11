import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  /* config options here */
  reactCompiler: true,

  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "ngrok-free.app",
    "*.ngrok-free.app",
  ],

  devIndicators: false, // reduces noise
  outputFileTracingRoot: __dirname,
  // The share card route reads Montserrat from disk; ship the files with it.
  outputFileTracingIncludes: {
    "/og/[slug]": ["./src/assets/fonts/*.woff"],
  },

  // Fix: Next.js 15+ sets Content-Disposition: attachment on /_next/image,
  // causing images to download when opened in a new tab.
  // Configure to inline so the browser renders the image directly.
  images: {
    contentDispositionType: "inline",
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },

  // Old per-platform URLs (Play Console and App Store listings link to these) move to /apps.
  async redirects() {
    const legacy = "android|ios|desktop|web";
    return [
      {
        source: `/:platform(${legacy})/:slug/:page(privacy|terms|support)`,
        destination: "/apps/:slug/:page",
        statusCode: 301,
      },
      {
        source: `/:platform(${legacy})/:slug`,
        destination: "/apps/:slug",
        statusCode: 301,
      },
      {
        source: `/:platform(${legacy})`,
        destination: "/apps?platform=:platform",
        statusCode: 301,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/protected_vecvel/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate",
          },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate",
          },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
  turbopack: {},
};

export default withSerwist(nextConfig);
