import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ServerUser } from "@/lib/auth/Server-User";
import { normalizeRole } from "@/lib/constants/roles";

// Role home paths kept server-safe so the layout never imports the client
// sidebar module while resolving the fallback redirect.
const DASHBOARD_HOME = {
  donor: "/dashboard/donors",
  volunteer: "/dashboard/volunteers",
  admin: "/dashboard/admin",
} as const;

// Auth routes must never be used as the "previous page" target, otherwise a
// signed-in visitor could bounce between auth pages forever.
const AUTH_PATHS = ["/login", "/log-in", "/register", "/registration"];

// What: resolves a safe same-origin path from the browser Referer header.
// Why: signed-in users who land on auth pages should go back where they came
// from without allowing open redirects or loops back into auth screens.
// How: only trusts a Referer whose host matches this request and whose path is
// not an auth or API route; returns path + query so the previous page restores.
function getReturnPath(headersList: Headers): string | null {
  const referer = headersList.get("referer");
  if (!referer) return null;

  try {
    const url = new URL(referer);
    const host = headersList.get("host");
    const forwardedHost = headersList.get("x-forwarded-host");
    if (url.host !== host && url.host !== forwardedHost) return null;

    const isAuthPath = AUTH_PATHS.some(
      (authPath) =>
        url.pathname === authPath || url.pathname.startsWith(`${authPath}/`),
    );
    if (isAuthPath || url.pathname.startsWith("/api/")) return null;

    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}

// Auth route group layout. Guests see login/registration as before; a signed-in
// user is sent back to the previous page (or their role dashboard when there
// is no safe previous page), so auth screens stay guest-only.
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await ServerUser();
  if (user) {
    const headersList = await headers();
    const role = normalizeRole(user.role) ?? "donor";
    redirect(getReturnPath(headersList) ?? DASHBOARD_HOME[role]);
  }

  return <>{children}</>;
}
