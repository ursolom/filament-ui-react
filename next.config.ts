import type { NextConfig } from 'next';

/**
 * Go is the only backend: the experimental `route.go` handlers under
 * `app/api/**` serve `/api/*` (shared code in `internal/`). There is
 * no TypeScript/Node API fallback, so `next build` always requires a
 * Go 1.24+ toolchain on PATH (or `TURBOPACK_GO` pointing at one) and
 * fails on hosts without one. The supported deployment is the
 * standalone self-host build (see Dockerfile and
 * docs/NEXTJS_GO_PRISMA_DESIGN.md § Deploy); a frontend-only host
 * such as Vercel can serve the pages with `NEXT_PUBLIC_API_BASE`
 * pointing at a Go-capable host.
 */
const nextConfig: NextConfig = {
  // Standalone output for the Docker/self-host deployment: Next
  // traces the server into `.next/standalone` (run `node server.js`)
  // and copies the compiled Go route executable with it, so the
  // runtime image needs Node only — no Go toolchain, no install.
  output: 'standalone',
  experimental: { goRoutes: true },
  async headers() {
    return [
      { source: '/docs/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] },
    ];
  },
  // The component gallery was retired in favour of the docs
  // (live previews now live on each /docs/components/[slug] page).
  async redirects() {
    return [
      { source: '/gallery', destination: '/docs', permanent: false },
      { source: '/gallery/:path*', destination: '/docs', permanent: false },
    ];
  },
};

export default nextConfig;
