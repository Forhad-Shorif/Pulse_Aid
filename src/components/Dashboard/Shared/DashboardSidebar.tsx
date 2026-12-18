"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Droplet,
  LogOut,
  X,
} from "lucide-react";

import { useSignOutConfirm } from "@/components/Authentication/Sign-Out";
import { getInitials, ROLE_LABELS, type SessionUser, type UserRole } from "@/lib/constants/roles";
import { cn } from "@/lib/utils";
import {
  getDashboardNavigation,
  isDashboardNavActive,
  PORTAL_LABELS,
} from "./DashboardNavItems";

type DashboardSidebarContentProps = {
  role: UserRole;
  user?: SessionUser;
  pathname: string;
  onNavigate?: () => void;
  onClose?: () => void;
};

// What: shared inner sidebar markup (brand, role menu, public link, user card).
// Why: desktop sidebar and mobile sheet drawer must stay visually identical.
// How: renders role-filtered navigation from `navigation.ts`; the logout icon
// opens the global centered confirmation dialog instead of signing out directly.
export function DashboardSidebarContent({
  role,
  user,
  pathname,
  onNavigate,
  onClose,
}: DashboardSidebarContentProps) {
  const { requestSignOut } = useSignOutConfirm();
  const items = getDashboardNavigation(role);
  const displayName = user?.name?.trim() || ROLE_LABELS[role];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-col gap-5 p-5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2.5"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-heading text-lg font-bold text-foreground">
                PulseAid
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant">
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
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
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

      <div className="flex flex-col gap-3 border-t border-outline-variant p-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground"
        >
          <ArrowLeft className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          Back to Public Site
        </Link>

        <div className="flex items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-low p-2.5">
          <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              getInitials(displayName)
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </p>
            <p className="truncate font-mono text-[11px] font-medium text-primary">
              {ROLE_LABELS[role]}
              {user?.email ? (
                <span className="font-sans text-on-surface-variant"> · {user.email}</span>
              ) : null}
            </p>
          </div>

          <button
            type="button"
            onClick={requestSignOut}
            aria-label="Log out"
            title="Log out"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <LogOut className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Desktop persistent sidebar (260px) matching the Figma dashboard layout.
export function DashboardSidebar(props: DashboardSidebarContentProps) {
  return (
    <aside className="hidden w-[260px] shrink-0 border-r border-outline-variant bg-surface-lowest lg:block">
      <div className="sticky top-0 h-svh">
        <DashboardSidebarContent {...props} />
      </div>
    </aside>
  );
}
