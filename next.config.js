/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Force unique build ID to bust browser cache
  generateBuildId: async () => {
    return `build-${Date.now()}`
  },
  // Disable static optimization for pages that need fresh data
  staticPageGenerationTimeout: 1000,
  // Ensure headers prevent caching for API routes
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig