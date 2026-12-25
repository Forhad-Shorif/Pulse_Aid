import type { Metadata } from "next";

import { DashboardRoleGate } from "@/components/Dashboards/DashboardRoleGate";
import { UserInfoView } from "@/components/Secret/UserInfoView";

export const metadata: Metadata = {
  title: "User Info · PulseAid",
  description: "Read-only admin view of a PulseAid user account and donor profile.",
};

// Admin-only user info page at /userinfo/[id]. Guests are sent to the
// unauthorized page; signed-in donors/volunteers are blocked before render.
export default async function UserInfoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DashboardRoleGate role="admin">
      <UserInfoView userId={id} />
    </DashboardRoleGate>
  );
}
