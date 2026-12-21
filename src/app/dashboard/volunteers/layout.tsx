import { DashboardRoleGate } from "@/components/Dashboards/DashboardRoleGate";

// Volunteer portal layout: guards the volunteer route subtree for the volunteer role.
export default async function VolunteersDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="volunteers">{children}</DashboardRoleGate>;
}
