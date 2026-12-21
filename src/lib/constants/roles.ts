import type { AssignableRole, UserRole } from "@/lib/types/auth-user";

// Role constants shared across the public navbar and dashboard shell.
export const ROLE_LABELS: Record<UserRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

// Backend role values exposed by admin filters and the role-change dialog.
export const ASSIGNABLE_ROLE_OPTIONS: {
  label: string;
  value: AssignableRole;
}[] = [
  { label: "Donor", value: "donors" },
  { label: "Volunteer", value: "volunteers" },
  { label: "Admin", value: "admin" },
];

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

// What: converts any supported role spelling into its backend assignable value.
// Why: admin payloads must always use the plural backend role names.
// How: normalizes first, then maps donor/volunteer/admin to backend role names.
export function toAssignableRole(role?: string | null): AssignableRole {
  const normalized = normalizeRole(role);
  if (normalized === "volunteer") return "volunteers";
  if (normalized === "admin") return "admin";
  return "donors";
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
