import type { NextConfig } from 'next';

/**
 * Docs site only. The demo lives in filament-ui-react-demo.
 *
 * Security headers are applied to every route. The CSP is as tight as
 * a statically generated Next.js docs site allows without a nonce
 * middleware: Next's inline bootstrap/RSC scripts and React inline
 * styles require 'unsafe-inline' for script/style, but everything
 * else is locked to this origin. The only cross-origin allowances are
 * badge/screenshot images (shields.io, GitHub raw) in case docs pages
 * embed them; fonts, scripts, styles and fetches are same-origin.
 * 'unsafe-eval' and ws: are development-only (HMR / React Refresh).
 */
const isDev = process.env.NODE_ENV === 'development';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://img.shields.io https://raw.githubusercontent.com https://github.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    // Docs need clipboard-write (copy buttons) and fullscreen only;
    // every device/sensor capability is off.
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), ' +
      'bluetooth=(), serial=(), hid=(), midi=(), accelerometer=(), ' +
      'gyroscope=(), magnetometer=(), xr-spatial-tracking=(), ' +
      'interest-cohort=(), clipboard-write=(self), fullscreen=(self)',
  },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/docs/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] },
    ];
  },
  async redirects() {
    return [
      { source: '/gallery', destination: '/docs', permanent: false },
      { source: '/gallery/:path*', destination: '/docs', permanent: false },
      { source: '/admin', destination: 'https://filament-ui-react-demo.vercel.app/admin', permanent: false },
      { source: '/admin/:path*', destination: 'https://filament-ui-react-demo.vercel.app/admin/:path*', permanent: false },
      { source: '/app', destination: 'https://filament-ui-react-demo.vercel.app/app', permanent: false },
      { source: '/app/:path*', destination: 'https://filament-ui-react-demo.vercel.app/app/:path*', permanent: false },
    ];
  },
};

export default nextConfig;
