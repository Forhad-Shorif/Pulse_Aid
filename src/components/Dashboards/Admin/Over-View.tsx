"use client";

import { StaffOverview } from "@/components/Dashboards/Sheare/StaffOverview";

// What: admin portal overview page component.
// Why: keeps the admin route thin while reusing the shared staff dashboard layout.
// How: renders the staff overview fixed to the admin role and role-scoped links.
export function AdminOverview() {
  return <StaffOverview role="admin" />;
}
