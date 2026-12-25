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

// Query flag picked up by SignedInNotice on the destination page so signed-in
// users get a welcome-back toast after the server redirect.
const SIGNED_IN_NOTICE = "signed-in";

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

// What: appends the one-time signed-in notice flag to a safe internal path.
// Why: the toast must fire on the destination page after the server redirect.
// How: parses relative to a dummy origin, sets the query flag, and returns the
// path + query + hash so existing params are preserved.
function withSignedInNotice(path: string): string {
  try {
    const url = new URL(path, "http://pulseaid.local");
    url.searchParams.set("notice", SIGNED_IN_NOTICE);
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return path;
  }
}

// Auth route group layout. Guests see login/registration as before; a signed-in
// user is sent back to the previous page (or their role dashboard when there
// is no safe previous page), so auth screens stay guest-only. The notice flag
// triggers a friendly welcome-back toast on the destination page.
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await ServerUser();
  if (user) {
    const headersList = await headers();
    const role = normalizeRole(user.role) ?? "donor";
    const target = getReturnPath(headersList) ?? DASHBOARD_HOME[role];
    redirect(withSignedInNotice(target));
  }

  return <>{children}</>;
}
