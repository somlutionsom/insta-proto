import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 's3.us-west-2.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '*.amazonaws.com',
      },
      // Picsum 이미지 허용 (데모용)
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      // 외부 이미지 URL 허용
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Edge Runtime 호환성을 위한 설정
  serverExternalPackages: ['@notionhq/client'],
};

export default nextConfig;
