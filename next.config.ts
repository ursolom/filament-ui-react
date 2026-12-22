import type { NextConfig } from 'next';

/** Docs site only. The demo lives in filament-ui-react-demo. */
const nextConfig: NextConfig = {
  async headers() {
    return [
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
