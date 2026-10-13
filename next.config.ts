import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
        pathname: "/premium_photo-1661290470322-a313098e7c2a",
      },
    ],
  },
};

export default nextConfig;
