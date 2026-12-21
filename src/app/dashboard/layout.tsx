import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/Dashboards/DashboardShell";
import { ServerUser } from "@/lib/auth/Server-User";

export const metadata: Metadata = {
  title: "Dashboard · PulseAid",
  description:
    "Role-based PulseAid dashboard for donors, volunteers, and administrators.",
};

// Shared dashboard layout: every /dashboard route requires a valid backend
// session before the role-aware shell (sidebar, mobile drawer, user menu) loads.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await ServerUser();
  if (!user) redirect("/unauthorized");

  return <DashboardShell>{children}</DashboardShell>;
}
