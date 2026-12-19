import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

import { API_BASE_URL } from "@/lib/api/config";

// Better Auth client — backend Express er `/api/auth/*` endpoint e call kore.
// Base origin ek jaygay (lib/api/config.ts) theke ashe; session cookie cross-origin
// hole `credentials: include` dorkar, tai fetchOptions e set kora.
export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
  // Backend er sign-up e bloodGroup/district/upazila required, tai client type e
  // oi fields declare kora hoy jate form gulo type-safe vabe pathate pare.
  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: { type: "string", required: true, input: true },
        district: { type: "string", required: true, input: true },
        upazila: { type: "string", required: true, input: true },
      },
    }),
  ],
});
