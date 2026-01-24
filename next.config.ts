import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'www.yasmarketing.ca',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'edtexszfjbuyblximypo.supabase.co',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'cdn.prod.website-files.com',
        port: '',
      },
    ],
  },
};

export default nextConfig;
