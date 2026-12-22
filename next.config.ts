import type { NextConfig } from "next";

// Backend origin the frontend proxies `/api/*` to. Production builds require the
// env explicitly so a forgotten Vercel variable fails the build instead of
// silently proxying to localhost; local dev keeps the port-8000 fallback.
const rawBackendUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
if (!rawBackendUrl && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is required for production builds.",
  );
}
const BACKEND_ORIGIN = (rawBackendUrl || "http://localhost:8000").replace(
  /\/+$/,
  "",
);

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
  // Proxy backend auth + business APIs through the frontend origin so the
  // Better Auth session cookie is first-party and server guards can read it.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_ORIGIN}/api/:path*`,
      },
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
