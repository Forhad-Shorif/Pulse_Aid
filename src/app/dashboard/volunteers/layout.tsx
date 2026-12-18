import { DashboardRoleGate } from "@/components/Dashboard/Shared/DashboardContent";

// Volunteer portal layout: guards the volunteer route subtree for the volunteer role.
export default function VolunteersDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardRoleGate role="volunteer">{children}</DashboardRoleGate>;
}
