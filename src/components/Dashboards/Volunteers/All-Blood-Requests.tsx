"use client";

import { AllBloodRequestsView } from "@/components/Dashboards/Sheare/AllBloodRequests";

// What: volunteer all-blood-requests page component.
// Why: keeps the volunteer route thin and reuses the shared request queue.
// How: renders the shared view fixed to the volunteer role (status-only actions).
export function VolunteersAllBloodRequests() {
  return <AllBloodRequestsView role="volunteer" />;
}
