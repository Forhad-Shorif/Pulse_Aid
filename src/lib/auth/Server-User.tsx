import { headers } from "next/headers";

import { BACKEND_API_URL } from "@/lib/api/backend";
import type { SessionUser } from "@/lib/types/auth-user";

// Session response returned by the backend Better Auth endpoint.
type SessionPayload = {
  user?: SessionUser | null;
};

// What: resolves the signed-in user from the backend on the server.
// Why: server guards must fail closed without trusting client-side session state.
// How: forwards the browser cookie to Better Auth's get-session and returns only
// the user (or null when signed out, blocked by network, or backend errors).
export async function ServerUser(): Promise<SessionUser | null> {
  try {
    const requestHeaders = await headers();
    const cookie = requestHeaders.get("cookie");
    if (!cookie) return null;

    const response = await fetch(`${BACKEND_API_URL}/api/auth/get-session`, {
      method: "GET",
      headers: { accept: "application/json", cookie },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as SessionPayload;
    return payload.user ?? null;
  } catch {
    // Fail closed: a network failure never grants dashboard access.
    return null;
  }
}
