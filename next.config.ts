import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Keep Docs/04 canonical auth URLs working while the auth route folders
  // follow the approved Doc/02 structure (`log-in`, `registration`).
  async redirects() {
    return [
      { source: "/login", destination: "/log-in", permanent: false },
      { source: "/register", destination: "/registration", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
