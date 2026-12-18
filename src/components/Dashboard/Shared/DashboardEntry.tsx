"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { authClient } from "@/lib/auth/client";
import { normalizeRole } from "@/lib/constants/roles";

import { DASHBOARD_HOME_PATHS } from "@/app/components/Dashboard-SideBar";
import { LoadingPanel } from "./DashboardUi";

// What: role-aware entry resolver for the shared `/dashboard` URL.
// Why: every role has its own guarded portal path under `/dashboard/{role}`.
// How: waits for Better Auth, then replaces the URL with the matching portal
// home; without a recognized session role it falls back to the donor portal.
export function DashboardEntry() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user as { role?: string } | undefined;
  const role = normalizeRole(sessionUser?.role) ?? "donor";

  useEffect(() => {
    if (isPending) return;
    router.replace(DASHBOARD_HOME_PATHS[role]);
  }, [isPending, role, router]);

  return <LoadingPanel rows={4} />;
}
