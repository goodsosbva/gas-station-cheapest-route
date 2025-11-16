import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/opinet/:path*",
        destination: "https://www.opinet.co.kr/api/:path*",
      },
    ];
  },
};

export default nextConfig;
