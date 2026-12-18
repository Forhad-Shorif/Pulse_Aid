export type UserRole = "donor" | "volunteer" | "admin";

export type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

export const ROLE_LABELS: Record<UserRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

// What: maps backend role strings to PulseAid's three allowed roles.
// Why: unknown roles must never silently become an elevated role.
// How: trims/lowercases input and returns null for anything outside the allow-list.
export function normalizeRole(role?: string | null): UserRole | null {
  const value = String(role ?? "").trim().toLowerCase();

  if (value === "donor" || value === "donors") return "donor";
  if (value === "volunteer" || value === "volunteers") return "volunteer";
  if (value === "admin" || value === "admins") return "admin";

  return null;
}

// What: returns the two-letter avatar fallback for a user's display name.
export function getInitials(name?: string | null): string {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "PA";

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
