/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@healthians/ui'],
  images: {
    domains: ['img.clerk.com', 'images.clerk.dev'],
  },
  // output: 'standalone', // Disabled due to Windows symlink issues
  experimental: {
    optimizePackageImports: ['@healthians/ui', 'lucide-react'],
  },
  // Force all pages to be dynamically rendered to avoid static generation issues with Context providers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-middleware-next',
            value: '1',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;