import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  async rewrites() {
    const origin = process.env.GOPU_CRM_ORIGIN;
    if (!origin) return [];
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.vercel.app') || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      throw new Error('GOPU_CRM_ORIGIN must be an exact HTTPS Vercel deployment origin');
    }
    return { beforeFiles: [
      '/admin/:path*', '/api/admin/:path*', '/auth/admin/:path*', '/crm-static/:path*',
      '/brand/gopu-exports-logo-2026.png',
      '/brand/gopu-exports-crm-2026.png',
    ].map(source => ({ source, destination: `${parsed.origin}${source}` })) };
  },
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    const localePattern = "/:locale(ar|zh|es|fr|de|pt|ru|ja|ko|hi|te|tr|it|vi|th|id)";
    return [
      { source: "/resources/inquiry-procurement-support", destination: "/resources/export-enquiry-support", permanent: true },
      {
        // Browser CSP reports must stay on their document's origin. Redirecting
        // www reports to the apex prevents delivery from the permanent CRM URL.
        source: "/:path((?!admin(?:/|$)|api/admin(?:/|$)|api/csp-report$|auth/admin(?:/|$)|crm-static(?:/|$)|brand/gopu-exports-(?:logo|crm)-2026.png$).*)",
        has: [{ type: "host", value: "www.gopuexports.com" }],
        destination: "https://gopuexports.com/:path*",
        permanent: true,
      },
      {
        source: localePattern,
        destination: "/",
        permanent: true,
      },
      {
        source: `${localePattern}/:path*`,
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/enquiry",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/export-markets",
        destination: "/markets",
        permanent: true,
      },
      {
        source: "/quality-certifications",
        destination: "/certifications",
        permanent: true,
      },
      {
        source: "/blogs",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/request-quote",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/quote",
        destination: "/contact",
        permanent: true,
      },
    ];
  },
  async headers() {
    const contentSecurityPolicy = [
      "default-src 'self'",
      "script-src 'self' https://va.vercel-scripts.com https://*.vercel-insights.com https://challenges.cloudflare.com 'report-sample'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co https://*.vercel-insights.com https://vitals.vercel-insights.com https://challenges.cloudflare.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://sentry.io",
      "frame-src https://challenges.cloudflare.com",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "report-uri /api/csp-report",
    ].join("; ");

    return [
      {
        // Rewritten CRM responses provide their own per-request nonce policy.
        source: "/((?!admin(?:/|$)|api/admin(?:/|$)|auth/admin(?:/|$)|crm-static(?:/|$)).*)",
        headers: [{ key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
      {
        source: "/(admin|dashboard|api)/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    qualities: [58, 62, 68, 75],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "fqepkwnjdlmauskofafd.supabase.co" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

const sentryEnabled = Boolean(process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN);

export default sentryEnabled
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      silent: true,
      telemetry: false,
      sourcemaps: {
        disable: !process.env.SENTRY_AUTH_TOKEN,
      },
      release: {
        create: Boolean(process.env.SENTRY_AUTH_TOKEN),
      },
      bundleSizeOptimizations: { excludeDebugStatements: true },
    })
  : nextConfig;
