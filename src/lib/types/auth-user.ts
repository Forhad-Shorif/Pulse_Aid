// Roles and the Better Auth session user shape shared across auth/dashboards.

// Frontend-normalized role used by routes, navigation and role-aware UI.
export type UserRole = "donor" | "volunteer" | "admin";

// Backend role values used by session gates and admin assignment endpoints.
export type AssignableRole = "donors" | "volunteers" | "admin";

export type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  status?: string | null;
  phone?: string | null;
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
};
