/** @type {import('next').NextConfig} */
const backend = process.env.MINTARA_BACKEND_URL;

if (!backend) {
  throw new Error("MINTARA_BACKEND_URL environment variable is not set. Please create a .env file with MINTARA_BACKEND_URL (e.g., http://127.0.0.1:5000).");
}

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backend.replace(/\/$/, '')}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
