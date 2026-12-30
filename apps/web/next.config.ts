import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@acp/contracts', '@acp/infra'],
  reactStrictMode: true,
};

export default nextConfig;
