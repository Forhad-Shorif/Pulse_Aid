// Browser API calls stay same-origin: Next.js rewrites `/api/*` to the backend
// (next.config.ts), so the Better Auth session cookie is first-party on the
// frontend domain and both client auth and SSR guards share the same cookie.
// Server-side absolute backend URLs live in `lib/api/backend.ts`.
export const API_BASE_URL = "";
