import type { NextConfig } from "next";

const API_BACKEND_URL = process.env.API_BACKEND_URL ?? "https://edm-back.doucsoft.dev";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // Proxy API Vers Laravel : les appels restent same-origin (localhost:3000)
      // pour que les cookies httpOnly (session + XSRF) fonctionnent normalement.
      {
        source: "/api/:path*",
        destination: `${API_BACKEND_URL}/api/:path*`,
      },
      {
        source: "/sanctum/:path*",
        destination: `${API_BACKEND_URL}/sanctum/:path*`,
      },
    ];
  },
};

export default nextConfig;