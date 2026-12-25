"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  UserRound,
} from "lucide-react";

import { SignOutButton } from "@/components/Authentication/Sign-Out";
import { dashboardPath } from "@/app/components/Dashboard-SideBar";
import { ProfileMenu } from "@/components/shared/ProfileMenu";
import { ThemeToggle } from "@/components/shared/Thime-Toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";
import { normalizeRole, ROLE_LABELS } from "@/lib/constants/roles";

// Main public navigation from the PulseAid Figma home page.
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search-donors" },
  { label: "Funding", href: "/funding" },
  { label: "Contact", href: "/#contact" },
] as const;

const isActiveLink = (pathname: string, href: string) => {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
};

// What: shared public navbar (emergency strip + brand + desktop/mobile navigation).
// Why: every public page needs one consistent header with session-aware actions.
// How: reads Better Auth session client-side; mobile navigation uses shadcn Sheet,
// and logout is delegated to the global centered confirmation dialog.
export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        role?: string | null;
      }
    | undefined;
  const role = normalizeRole(user?.role);
  const dashboardRole = role ?? "donor";
  const isSignedIn = Boolean(user);

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-lowest/95 shadow-sm backdrop-blur-xl">
      {/* 24/7 emergency strip — inverse tokens keep it dark in both themes */}
      <div className="border-b border-outline-variant bg-inverse-surface text-inverse-on-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="inline-block size-2 shrink-0 rounded-full bg-success"
              aria-hidden="true"
            />
            <span className="truncate text-xs text-inverse-on-surface/75">
              24/7 Emergency Helpline:
            </span>
            <a
              href="tel:+8801711000911"
              className="shrink-0 font-mono text-xs font-semibold text-inverse-on-surface hover:underline"
            >
              +880 1711-000911
            </a>
          </div>

          <div className="hidden items-center gap-3 text-xs sm:flex">
            <span className="text-inverse-on-surface/75">64 Districts Covered</span>
            <span className="text-inverse-on-surface/40" aria-hidden="true">
              •
            </span>
            <Link
              href="/search-donors"
              className="inline-flex items-center gap-1 font-semibold text-inverse-primary hover:underline"
            >
              Find Verified Donors
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation row */}
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 xl:gap-4">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">
              PulseAid
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant sm:block">
              Blood Network
            </span>
          </span>
        </Link>

        {/* Desktop pill navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 rounded-full border border-outline-variant bg-surface-low p-1 lg:flex xl:gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active = isActiveLink(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors xl:px-4 xl:text-sm",
                  active
                    ? "border-outline-variant bg-surface-lowest text-primary shadow-sm"
                    : "border-transparent text-on-surface-variant hover:bg-surface-lowest/70 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-2 lg:flex xl:gap-2.5">
          <ThemeToggle className="size-9 rounded-full border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low" />

          {isPending ? (
            <span
              aria-hidden="true"
              className="h-10 w-32 animate-pulse rounded-full bg-surface-container"
            />
          ) : isSignedIn ? (
            <>
              <Link
                href={dashboardPath(dashboardRole)}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap"
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Dashboard
              </Link>
              <ProfileMenu />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Log in
              </Link>
              <Link
                href="/register"
                className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <HeartHandshake className="size-4" aria-hidden="true" />
                Join as a Donor
              </Link>
            </>
          )}
        </div>

        {/* Mobile actions: compact Dashboard (signed-in) + menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {!isPending && isSignedIn && (
            <Link
              href={dashboardPath(dashboardRole)}
              className="pulse-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap"
            >
              <LayoutDashboard className="size-3.5" aria-hidden="true" />
              Dashboard
            </Link>
          )}

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                aria-label="Open navigation menu"
                className="grid size-10 place-items-center rounded-lg border border-outline-variant text-foreground transition-colors hover:bg-surface-low"
              />
            }
          >
            <Menu className="size-5" strokeWidth={2} aria-hidden="true" />
          </SheetTrigger>

          <SheetContent
            side="right"
            className="w-[88vw] max-w-sm gap-0 border-outline-variant bg-surface-lowest p-0"
          >
            <SheetHeader className="border-b border-outline-variant px-5 py-5">
              <SheetTitle className="font-heading text-base font-extrabold">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2.5"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Droplet
                      className="size-5"
                      fill="currentColor"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex flex-col text-left leading-tight">
                    <span className="text-base font-extrabold text-foreground">
                      PulseAid
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
                      Blood Network
                    </span>
                  </span>
                </Link>
              </SheetTitle>
              <SheetDescription className="sr-only">
                PulseAid public navigation links and account actions.
              </SheetDescription>
            </SheetHeader>

            <nav
              aria-label="Mobile navigation"
              className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4"
            >
              {NAV_LINKS.map((link) => {
                const active = isActiveLink(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors",
                      active
                        ? "bg-surface-low text-primary"
                        : "text-on-surface-variant hover:bg-surface-low hover:text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="mt-3 flex items-center justify-between border-t border-outline-variant px-3.5 pt-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Appearance
                </span>
                <ThemeToggle className="size-9 rounded-full border-outline-variant bg-surface-lowest text-primary hover:bg-surface-low" />
              </div>
            </nav>

            <div className="border-t border-outline-variant bg-surface-low px-5 py-4">
              {isPending ? (
                <span
                  aria-hidden="true"
                  className="block h-11 w-full animate-pulse rounded-lg bg-surface-container"
                />
              ) : isSignedIn ? (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-container text-primary">
                      <UserRound className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">
                        {user?.name || "PulseAid user"}
                      </span>
                      <span className="block truncate text-xs text-on-surface-variant">
                        {role ? ROLE_LABELS[role] : "Member"}
                      </span>
                    </span>
                  </div>

                  <Link
                    href={dashboardPath(dashboardRole)}
                    onClick={() => setMobileOpen(false)}
                    className="pulse-btn inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold"
                  >
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    Dashboard
                  </Link>

                  <Link
                    href={dashboardPath(dashboardRole, "profile")}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container"
                  >
                    <UserRound className="size-4" aria-hidden="true" />
                    My Profile
                  </Link>

                  <SignOutButton
                    onRequested={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-danger/25 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/15"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Logout
                  </SignOutButton>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container"
                  >
                    <LogIn className="size-4" aria-hidden="true" />
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="pulse-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold"
                  >
                    <HeartHandshake className="size-4" aria-hidden="true" />
                    Join as a Donor
                  </Link>
                  <a
                    href="tel:+8801711000911"
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-primary hover:underline"
                  >
                    <PhoneCall className="size-3.5" aria-hidden="true" />
                    24/7 Helpline: +880 1711-000911
                  </a>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
        </div>
      </div>
    </header>
  );
}
