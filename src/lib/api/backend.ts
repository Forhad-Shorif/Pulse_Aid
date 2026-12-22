// Absolute backend origin for server-side calls (Server Components / guards).
// Why: browser requests use the same-origin `/api/*` rewrite, but server-side
// fetches cannot resolve a relative URL.
// How: reads the same env next.config.ts uses for rewrites; local dev falls back
// to the port-8000 backend. Only import this from server-only modules.
const rawBackendUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

export const BACKEND_API_URL = (rawBackendUrl || "http://localhost:8000").replace(
  /\/+$/,
  "",
);
