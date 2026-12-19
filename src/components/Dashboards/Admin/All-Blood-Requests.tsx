"use client";

import { AllBloodRequestsView } from "@/components/Dashboards/Sheare/AllBloodRequests";

// What: admin all-blood-requests page component.
// Why: keeps the admin route thin and reuses the shared request queue.
// How: renders the shared view fixed to the admin role (full management actions).
export function AdminAllBloodRequests() {
  return <AllBloodRequestsView role="admin" />;
}
