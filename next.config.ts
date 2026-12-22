import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: { goRoutes: true },
  async headers() {
    return [
      { source: '/docs/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] },
      { source: '/gallery/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] },
    ];
  },
};

export default nextConfig;
