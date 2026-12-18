import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Droplet,
  Flag,
  HeartHandshake,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  PlusCircle,
  UserRound,
  Users,
} from "lucide-react";

import type { UserRole } from "@/lib/constants/roles";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const PORTAL_LABELS: Record<UserRole, string> = {
  donor: "Donor Portal",
  volunteer: "Volunteer Portal",
  admin: "Admin Portal",
};

// Role home URLs follow the role-nested dashboard structure in Docs/02.
export const DASHBOARD_HOME_PATHS: Record<UserRole, string> = {
  donor: "/dashboard/donors",
  volunteer: "/dashboard/volunteers",
  admin: "/dashboard/admin",
};

const DASHBOARD_ROLE_SLUGS: Record<UserRole, string> = {
  donor: "donors",
  volunteer: "volunteers",
  admin: "admin",
};

// Builds a role-scoped dashboard URL (shared pages receive the active role).
export function dashboardPath(role: UserRole, path = ""): string {
  const base = DASHBOARD_HOME_PATHS[role];
  const clean = path.replace(/^\/+/, "");
  return clean ? `${base}/${clean}` : base;
}

// Resolves which portal the current URL belongs to; null on `/dashboard`.
export function getDashboardRoleFromPath(pathname: string): UserRole | null {
  const segment = pathname.split("/")[2] ?? "";
  if (segment === DASHBOARD_ROLE_SLUGS.admin) return "admin";
  if (segment === DASHBOARD_ROLE_SLUGS.volunteer) return "volunteer";
  if (segment === DASHBOARD_ROLE_SLUGS.donor) return "donor";
  return null;
}

// What: role-wise sidebar navigation from Docs/07 using role-scoped URLs.
// Why: every portal reuses one source of truth for labels, icons and links.
// How: returns a flat list for the given role; shared pages stay identical
// across portals while each role gets its own guarded route prefix.
export function getDashboardNavigation(role: UserRole): DashboardNavItem[] {
  const sharedTail: DashboardNavItem[] = [
    {
      label: "Messages",
      href: dashboardPath(role, "messages"),
      icon: MessageSquare,
    },
    {
      label: "Reports",
      href: dashboardPath(role, "reports"),
      icon: Flag,
    },
    {
      label: "Profile",
      href: dashboardPath(role, "profile"),
      icon: UserRound,
    },
  ];

  if (role === "admin") {
    return [
      { label: "Dashboard", href: dashboardPath(role), icon: LayoutDashboard },
      {
        label: "All Users",
        href: dashboardPath(role, "all-users"),
        icon: Users,
      },
      {
        label: "All Blood Requests",
        href: dashboardPath(role, "all-blood-donation-requests"),
        icon: Droplet,
      },
      ...sharedTail,
    ];
  }

  if (role === "volunteer") {
    return [
      { label: "Dashboard", href: dashboardPath(role), icon: LayoutDashboard },
      {
        label: "All Blood Requests",
        href: dashboardPath(role, "all-blood-donation-requests"),
        icon: Droplet,
      },
      {
        label: "Camp Announcements",
        href: dashboardPath(role, "blood-camp-announcements"),
        icon: Megaphone,
      },
      {
        label: "Important Notices",
        href: dashboardPath(role, "important-announcements"),
        icon: Bell,
      },
      ...sharedTail,
    ];
  }

  return [
    { label: "Dashboard", href: dashboardPath(role), icon: LayoutDashboard },
    {
      label: "My Donation Requests",
      href: dashboardPath(role, "my-donation-requests"),
      icon: Droplet,
    },
    {
      label: "My Donations",
      href: dashboardPath(role, "my-donations"),
      icon: HeartHandshake,
    },
    {
      label: "Create Request",
      href: dashboardPath(role, "create-donation-request"),
      icon: PlusCircle,
    },
    {
      label: "Blood Camps",
      href: dashboardPath(role, "blood-camps"),
      icon: Megaphone,
    },
    {
      label: "Important Notices",
      href: dashboardPath(role, "important-announcements"),
      icon: Bell,
    },
    ...sharedTail,
  ];
}

// Active state: role overview matches exactly; nested items match by prefix.
export function isDashboardNavActive(pathname: string, href: string): boolean {
  if (Object.values(DASHBOARD_HOME_PATHS).includes(href)) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
