import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["ticketing.dev"],
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  experimental: {
    agentUpgrade: "security",
  },

};

export default nextConfig;
