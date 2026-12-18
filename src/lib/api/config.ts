// Backend origin shared by every API call. NEXT_PUBLIC_ prefix is safe because
// this is only the public API URL — no ImageBB/Mongo/Better Auth secrets here.
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");
