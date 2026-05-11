/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /**
   * FIX 1: images.domains is deprecated in Next.js 14+.
   * Replaced with images.remotePatterns which is the current API.
   *
   * FIX 2: Added localhost:8080 so user-uploaded avatars served by the
   * Spring Boot backend are allowed by next/image.
   * Without this, <img> tags work but next/image's <Image> component
   * throws "hostname not configured" errors.
   */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/uploads/**',
      },
    ],
  },

  /**
   * Optional Next.js → Spring Boot proxy rewrite.
   * Allows server-side Next.js code to call /api/backend/... without
   * hard-coding the backend host.  Client-side code continues to call
   * http://localhost:8080/api directly (see lib/api.ts BASE_URL).
   */
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination: 'http://localhost:8080/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
