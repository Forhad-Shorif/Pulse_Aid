import { createAuthClient } from "better-auth/react";
import { API_BASE_URL } from "@/lib/api/config";

// Better Auth client — backend Express er `/api/auth/*` endpoint e call kore.
// Base origin ek jaygay (lib/api/config.ts) theke ashe; session cookie cross-origin
// hole `credentials: include` dorkar, tai fetchOptions e set kora.
export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});
