import type { Metadata } from "next";

import { DashboardShell } from "@/components/Dashboard/Shared/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard · PulseAid",
  description:
    "Role-based PulseAid dashboard for donors, volunteers, and administrators.",
};

// Shared dashboard layout: every /dashboard route renders inside the
// role-aware shell (sidebar, mobile drawer, user menu).
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
