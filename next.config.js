/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // The app never uses next/image. Turning the optimizer off removes the
  // /_next/image endpoint, the target of several advisories with no 14.x fix.
  images: {
    unoptimized: true,
  },
  // /thumbnails/* is served by app/api/thumbnails at request time, so thumbnails
  // the scanner writes while the app runs show without a restart. beforeFiles
  // runs ahead of the public/ check, which only knows files present at startup.
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/thumbnails/:path*', destination: '/api/thumbnails/:path*' },
      ],
    }
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

module.exports = nextConfig