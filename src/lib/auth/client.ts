import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

// Better Auth client — calls `/api/auth/*` on this same origin; Next.js proxies
// it to the backend so the session cookie stays first-party. `credentials:
// include` keeps the cookie on every auth request.
export const authClient = createAuthClient({
  fetchOptions: {
    credentials: "include",
  },
  // Backend er Better Auth user e thaka additional fields declare kora hoy,
  // jate signup input ar `useSession()` duitai type-safe thake.
  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: { type: "string", required: true, input: true },
        district: { type: "string", required: true, input: true },
        upazila: { type: "string", required: true, input: true },
        role: { type: "string", input: false },
        status: { type: "string", input: false },
        phone: { type: "string", required: false, input: true },
      },
    }),
  ],
});
