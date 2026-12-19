"use client";

import { StaffOverview } from "@/components/Dashboards/Sheare/StaffOverview";

// What: volunteer portal overview page component.
// Why: keeps the volunteer route thin while reusing the shared staff dashboard layout.
// How: renders the staff overview fixed to the volunteer role and role-scoped links.
export function VolunteersOverview() {
  return <StaffOverview role="volunteer" />;
}
