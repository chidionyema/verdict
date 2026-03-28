import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const isDev = process.env.NODE_ENV === 'development';

// Content Security Policy - exclude upgrade-insecure-requests in dev
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://challenges.cloudflare.com https://vercel.live;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https://*.supabase.co https://*.stripe.com https://via.placeholder.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://api.resend.com https://vercel.live https://vitals.vercel-analytics.com;
  frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://challenges.cloudflare.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  ${isDev ? '' : 'upgrade-insecure-requests;'}
`.replace(/\s{2,}/g, ' ').trim();

const nextConfig: NextConfig = {
  // Performance optimizations
  compress: true,
  poweredByHeader: false,

  // Redirects: /judge/* → /experts/*
  async redirects() {
    return [
      // Main judge routes → experts
      { source: '/judge', destination: '/experts/dashboard', permanent: true },
      { source: '/judge/qualify', destination: '/experts/apply', permanent: true },
      { source: '/judge/earnings', destination: '/experts/earnings', permanent: true },
      { source: '/judge/performance', destination: '/experts/performance', permanent: true },
      { source: '/judge/history', destination: '/experts/history', permanent: true },
      { source: '/judge/verify', destination: '/experts/verify', permanent: true },
      { source: '/judge/my-verdicts', destination: '/experts/history', permanent: true },
      { source: '/judge/requests/:id', destination: '/experts/verdict/:id', permanent: true },
      { source: '/judge/verdict/:id', destination: '/experts/verdict/:id', permanent: true },
      // Catch-all for any other /judge routes
      { source: '/judge/:path*', destination: '/experts/:path*', permanent: true },
      // Legacy routes
      { source: '/become-a-judge', destination: '/experts', permanent: true },
      { source: '/become-an-expert', destination: '/experts', permanent: true },
    ];
  },
  
  // Vercel-specific optimizations
  serverExternalPackages: ['@supabase/supabase-js'],

  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.in',
        port: '',
        pathname: '/storage/v1/object/public/**',
      }
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },

  // Security and caching headers
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=10, stale-while-revalidate=59' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
      {
        source: '/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          // Only send HSTS in production - breaks localhost in Safari
          ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' }]),
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          { key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=600' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
