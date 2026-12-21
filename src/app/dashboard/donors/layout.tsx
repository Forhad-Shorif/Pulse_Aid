import { DashboardRoleGate } from "@/components/Dashboards/DashboardRoleGate";

// Donor portal layout: guards the donor route subtree for the donor role.
export default async function DonorsDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="donors">{children}</DashboardRoleGate>;
}
