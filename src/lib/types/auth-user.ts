// Roles and the Better Auth session user shape shared across auth/dashboards.

export type UserRole = "donor" | "volunteer" | "admin";

export type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};
