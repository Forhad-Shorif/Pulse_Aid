"use client";

import { authClient } from "@/lib/auth/client";
import {
  normalizeRole,
  type UserRole,
} from "@/lib/constants/roles";

import { DASHBOARD_HOME_PATHS } from "./DashboardNavItems";
import { AccessDenied, LoadingPanel } from "./DashboardUi";

// What: UI-only role gate for each role-scoped dashboard layout.
// Why: hide mismatched portal pages while backend remains the real access boundary.
// How: waits for Better Auth, allows local preview when no session exists yet,
// and shows AccessDenied when a signed-in user opens another role's portal.
export function DashboardRoleGate({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <LoadingPanel rows={4} />;

  const sessionUser = session?.user as { role?: string } | undefined;

  if (sessionUser) {
    const actualRole = normalizeRole(sessionUser.role);
    if (actualRole !== role) {
      return (
        <AccessDenied
          requiredRole={role}
          onGoBack={() => window.history.back()}
        />
      );
    }
  }

  return <>{children}</>;
}

// What: shared dashboard main content area beneath the sidebar.
// Why: all role portals need identical max-width, spacing and skip-link target.
// How: keeps extra top padding on mobile so the floating menu button never
// covers page content while desktop uses the same spacing as the Figma frame.
export function DashboardContent({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main
      id="dashboard-main"
      className="flex-1 px-4 pt-20 pb-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {children}
      </div>
    </main>
  );
}

export { DASHBOARD_HOME_PATHS };
