import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/clothing",
        destination: "/clothing/men",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
