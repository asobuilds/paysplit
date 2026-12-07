import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // Keep this for Prisma, which you already added
  serverExternalPackages: ['@prisma/client'],
};

export default nextConfig;
