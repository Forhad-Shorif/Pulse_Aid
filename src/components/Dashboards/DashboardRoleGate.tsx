import { redirect } from "next/navigation";

import { ServerUser } from "@/lib/auth/Server-User";
import type { AssignableRole } from "@/lib/types/auth-user";

// What: server-side role gate for each role-scoped dashboard layout.
// Why: users must never preview another portal's pages before API responses land.
// How: resolves the session from the backend cookie, compares the stored backend
// role directly, and redirects guests or mismatched/blocked users away.
export async function DashboardRoleGate({
  role,
  children,
}: {
  role: AssignableRole;
  children: React.ReactNode;
}) {
  const user = await ServerUser();

  if (!user) redirect("/unauthorized");
  if (user.role !== role || user.status !== "active") redirect("/unaccess");

  return <>{children}</>;
}
