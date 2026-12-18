"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth/client";
import {
  normalizeRole,
  type SessionUser,
  type UserRole,
} from "@/lib/constants/roles";

import { DashboardContent } from "./DashboardContent";
import {
  getDashboardRoleFromPath,
} from "./DashboardNavItems";
import { DashboardSidebar, DashboardSidebarContent } from "./DashboardSidebar";

// What: responsive dashboard chrome with sidebar only (no topbar).
// Why: the dashboard keeps navigation in one persistent sidebar on desktop and
// a slide-in drawer on mobile, matching the updated PulseAid dashboard rule.
// How: reads Better Auth session client-side, uses the URL role for local
// preview, and opens the drawer from a floating mobile menu button.
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = authClient.useSession();

  const user = session?.user as
    | (SessionUser & { id?: string })
    | undefined;
  const actualRole = normalizeRole(user?.role);
  const routeRole = getDashboardRoleFromPath(pathname);
  const role: UserRole = actualRole ?? routeRole ?? "donor";

  // Close the mobile drawer whenever navigation changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-svh w-full bg-background">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to dashboard content
      </a>

      <DashboardSidebar role={role} user={user} pathname={pathname} />

      {/* Mobile navigation drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[280px] max-w-[85vw] gap-0 border-outline-variant bg-surface-lowest p-0"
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

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Floating mobile menu button replaces the old dashboard topbar */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="fixed top-4 left-4 z-40 grid size-11 place-items-center rounded-xl border border-outline-variant bg-surface-lowest text-foreground shadow-sm transition-colors hover:bg-surface-low lg:hidden"
        >
          <Menu className="size-5" strokeWidth={2} aria-hidden="true" />
        </button>

        <DashboardContent>{children}</DashboardContent>
      </div>
    </div>
  );
}
