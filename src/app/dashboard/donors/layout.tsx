import { DashboardRoleGate } from "@/components/Dashboard/Shared/DashboardContent";

// Donor portal layout: guards the donor route subtree for the donor role.
export default function DonorsDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="donor">{children}</DashboardRoleGate>;
}
