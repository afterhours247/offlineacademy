/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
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