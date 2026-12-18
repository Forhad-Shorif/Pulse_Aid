import { DashboardRoleGate } from "@/components/Dashboard/Shared/DashboardContent";

// Admin portal layout: shell comes from `/dashboard/layout.tsx`, this gate
// keeps the admin routes limited to the admin role while backend enforces access.
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="admin">{children}</DashboardRoleGate>;
}
