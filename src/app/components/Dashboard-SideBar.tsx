"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Droplet,
  Flag,
  HeartHandshake,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PlusCircle,
  Star,
  SunMoon,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { useSignOutConfirm } from "@/components/Authentication/Sign-Out";
import { ThemeToggle } from "@/components/shared/Thime-Toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth/client";
import {
  getInitials,
  normalizeRole,
  ROLE_LABELS,
} from "@/lib/constants/roles";
import type { SessionUser, UserRole } from "@/lib/types/auth-user";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const PORTAL_LABELS: Record<UserRole, string> = {
  donor: "Donor Portal",
  volunteer: "Volunteer Portal",
  admin: "Admin Portal",
};

export const DASHBOARD_HOME_PATHS: Record<UserRole, string> = {
  donor: "/dashboard/donors",
  volunteer: "/dashboard/volunteers",
  admin: "/dashboard/admin",
};

export function dashboardPath(role: UserRole, path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return clean ? `${DASHBOARD_HOME_PATHS[role]}/${clean}` : DASHBOARD_HOME_PATHS[role];
}

export function getDashboardRoleFromPath(pathname: string): UserRole | null {
  const segment = pathname.split("/")[2];
  if (segment === "admin") return "admin";
  if (segment === "volunteers") return "volunteer";
  if (segment === "donors") return "donor";
  return null;
}

const MENU_BY_ROLE: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Dashboard", href: DASHBOARD_HOME_PATHS.admin, icon: LayoutDashboard },
    { label: "All Users", href: dashboardPath("admin", "all-users"), icon: Users },
    {
      label: "All Blood Requests",
      href: dashboardPath("admin", "all-blood-donation-requests"),
      icon: Droplet,
    },
    {
      label: "Live Posts",
      href: dashboardPath("admin", "live-posts"),
      icon: HeartPulse,
    },
    { label: "Messages", href: dashboardPath("admin", "messages"), icon: MessageSquare },
    { label: "Reports", href: dashboardPath("admin", "reports"), icon: Flag },
    { label: "Profile", href: dashboardPath("admin", "profile"), icon: UserRound },
  ],
  volunteer: [
    { label: "Dashboard", href: DASHBOARD_HOME_PATHS.volunteer, icon: LayoutDashboard },
    {
      label: "All Blood Requests",
      href: dashboardPath("volunteer", "all-blood-donation-requests"),
      icon: Droplet,
    },
    {
      label: "Live Posts",
      href: dashboardPath("volunteer", "live-posts"),
      icon: HeartPulse,
    },
    {
      label: "Camp Announcements",
      href: dashboardPath("volunteer", "blood-camp-announcements"),
      icon: Megaphone,
    },
    {
      label: "Important Notices",
      href: dashboardPath("volunteer", "important-announcements"),
      icon: Bell,
    },
    { label: "Messages", href: dashboardPath("volunteer", "messages"), icon: MessageSquare },
    { label: "Reports", href: dashboardPath("volunteer", "reports"), icon: Flag },
    { label: "Reviews", href: dashboardPath("volunteer", "reviews"), icon: Star },
    { label: "Profile", href: dashboardPath("volunteer", "profile"), icon: UserRound },
  ],
  donor: [
    { label: "Dashboard", href: DASHBOARD_HOME_PATHS.donor, icon: LayoutDashboard },
    {
      label: "My Donation Requests",
      href: dashboardPath("donor", "my-donation-requests"),
      icon: Droplet,
    },
    { label: "My Donations", href: dashboardPath("donor", "my-donations"), icon: HeartHandshake },
    {
      label: "Create Request",
      href: dashboardPath("donor", "create-donation-request"),
      icon: PlusCircle,
    },
    { label: "Blood Camps", href: dashboardPath("donor", "blood-camps"), icon: Megaphone },
    {
      label: "Important Notices",
      href: dashboardPath("donor", "important-announcements"),
      icon: Bell,
    },
    { label: "Messages", href: dashboardPath("donor", "messages"), icon: MessageSquare },
    { label: "Reports", href: dashboardPath("donor", "reports"), icon: Flag },
    { label: "Profile", href: dashboardPath("donor", "profile"), icon: UserRound },
  ],
};

export function getDashboardNavigation(role: UserRole): NavItem[] {
  return MENU_BY_ROLE[role];
}

export function isDashboardNavActive(pathname: string, href: string): boolean {
  const isHome = Object.values(DASHBOARD_HOME_PATHS).includes(href);
  return isHome
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarContentProps = {
  role: UserRole;
  user?: SessionUser;
  pathname: string;
  onNavigate?: () => void;
  onClose?: () => void;
};

export function DashboardSidebarContent({
  role,
  user,
  pathname,
  onNavigate,
  onClose,
}: SidebarContentProps) {
  const { requestSignOut } = useSignOutConfirm();
  const items = MENU_BY_ROLE[role];
  const displayName = user?.name?.trim() || "PulseAid user";
  const roleLabel = ROLE_LABELS[role];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:gap-5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground sm:size-10">
              <Droplet className="size-4.5 sm:size-5" fill="currentColor" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-heading text-base font-bold text-foreground sm:text-lg">PulseAid</span>
              <span className="text-[10px] font-medium text-on-surface-variant sm:text-[11px]">
                {PORTAL_LABELS[role]}
              </span>
            </span>
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="grid size-9 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground lg:hidden"
            >
              <X className="size-[18px]" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <Link
          href={dashboardPath(role, "profile")}
          onClick={onNavigate}
          className="group flex items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-low p-2 transition-colors hover:border-primary/40 sm:gap-3 sm:p-2.5"
        >
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-[11px] font-bold text-primary-foreground sm:size-10 sm:text-xs">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={displayName} className="size-full object-cover" />
            ) : (
              getInitials(displayName)
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              {displayName}
            </span>
            <span className="block truncate text-[11px] font-medium text-primary">
              {roleLabel}
              {user?.email ? (
                <span className="font-sans text-on-surface-variant"> · {user.email}</span>
              ) : null}
            </span>
          </span>
          <ChevronRight
            className="size-4 shrink-0 text-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </Link>

        <div>
          <p className="mb-1.5 px-3 text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
            Menu
          </p>
          <nav
            aria-label={`${PORTAL_LABELS[role]} navigation`}
            className="flex flex-col gap-1"
          >
            {items.map((item) => {
              const Icon = item.icon;
              const active = isDashboardNavActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors sm:px-3 sm:py-2.5 sm:text-sm",
                    active
                      ? "bg-surface-low font-semibold text-primary"
                      : "text-on-surface-variant hover:bg-surface-low hover:text-foreground",
                  )}
                >
                  <Icon
                    className="size-[18px] shrink-0"
                    strokeWidth={active ? 2.2 : 1.8}
                    fill={active ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-1 border-t border-outline-variant p-3.5 sm:gap-1.5 sm:p-5">
        {/* Appearance control lives in the sidebar so dashboard routes can switch themes too. */}
        <div className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1 sm:px-3 sm:py-1.5">
          <span className="flex items-center gap-2.5 text-xs text-on-surface-variant sm:text-sm">
            <SunMoon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
            Appearance
          </span>
          <ThemeToggle className="size-8 shrink-0 rounded-lg border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low" />
        </div>

        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground sm:px-3 sm:py-2 sm:text-sm"
        >
          <ArrowLeft className="size-4 sm:size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          Back to Public Site
        </Link>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            requestSignOut();
          }}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger sm:px-3 sm:py-2 sm:text-sm"
        >
          <LogOut className="size-4 sm:size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as (SessionUser & { id?: string }) | undefined;
  const role =
    normalizeRole(user?.role) ?? getDashboardRoleFromPath(pathname) ?? "donor";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <aside className="hidden w-[260px] shrink-0 border-r border-outline-variant bg-surface-lowest lg:block dark:bg-linear-to-b dark:from-sidebar dark:to-surface-low">
        <div className="sticky top-0 h-svh">
          <DashboardSidebarContent
            role={role}
            user={user}
            pathname={pathname}
          />
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="fixed top-3 left-3 z-40 grid size-10 place-items-center rounded-xl border border-outline-variant bg-surface-lowest/95 text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-surface-low dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low lg:hidden"
      >
        <Menu className="size-4.5" strokeWidth={2} aria-hidden="true" />
      </button>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[280px] max-w-[85vw] gap-0 border-outline-variant bg-surface-lowest p-0 dark:bg-linear-to-b dark:from-sidebar dark:to-surface-low"
        >
          <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Role-based navigation links for your PulseAid dashboard.
          </SheetDescription>
          <DashboardSidebarContent
            role={role}
            user={user}
            pathname={pathname}
            onNavigate={() => setMobileOpen(false)}
            onClose={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
