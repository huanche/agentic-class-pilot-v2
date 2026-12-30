import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@acp/contracts', '@acp/infra'],
  reactStrictMode: true,
};

export default nextConfig;
