import { ServerUser } from "@/lib/auth/Server-User";
import { normalizeRole } from "@/lib/constants/roles";
import type { UserRole } from "@/lib/types/auth-user";

import { AccessDenied } from "./DashboardUi";

// What: server-side role gate for each role-scoped dashboard layout.
// Why: users must never preview another portal's pages before API responses land.
// How: resolves the session from the backend cookie, normalizes its role, and
// renders AccessDenied unless the signed-in active user matches the portal role.
export async function DashboardRoleGate({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const user = await ServerUser();

  if (!user) {
    return <AccessDenied requiredRole={role} />;
  }

  const actualRole = normalizeRole(user.role);
  const isBlocked = String(user.status ?? "").toLowerCase() === "blocked";
  if (actualRole !== role || isBlocked) {
    return <AccessDenied requiredRole={role} />;
  }

  return <>{children}</>;
}
