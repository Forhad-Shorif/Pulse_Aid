import { DashboardRoleGate } from "@/components/Dashboards/DashboardRoleGate";

// Admin portal layout: shell comes from `/dashboard/layout.tsx`, this gate
// keeps the admin routes limited to the admin role while backend enforces access.
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="admin">{children}</DashboardRoleGate>;
}
