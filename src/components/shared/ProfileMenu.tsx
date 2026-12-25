"use client";

import Link from "next/link";
import { CircleUserRound, LayoutDashboard, LogOut } from "lucide-react";

import { SignOutButton } from "@/components/Authentication/Sign-Out";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth/client";
import { getInitials, normalizeRole, ROLE_LABELS } from "@/lib/constants/roles";
import { dashboardPath } from "@/app/components/Dashboard-SideBar";

// What: logged-in avatar + dropdown used by the public navbar.
// Why: keeps profile/dashboard/logout actions consistent on every public page.
// How: reads Better Auth session client-side; logout goes through the global
// centered confirmation dialog. Guests are handled by the navbar itself.
export function ProfileMenu() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-pulse rounded-full bg-surface-container sm:w-36"
      />
    );
  }

  const user = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
      }
    | undefined;

  if (!user) return null;

  const name = user.name?.trim() || "PulseAid user";
  const role = normalizeRole(user.role);
  const roleLabel = role ? ROLE_LABELS[role] : "Member";
  const dashboardRole = role ?? "donor";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Open profile menu"
            className="flex items-center gap-2.5 rounded-full border border-outline-variant bg-surface-lowest py-1 pr-3 pl-1 text-left shadow-2xs transition-colors hover:border-primary/50"
          />
        }
      >
        <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={name}
              className="size-full object-cover"
            />
          ) : (
            getInitials(name)
          )}
        </span>
        <span className="hidden xl:block">
          <span className="block max-w-28 truncate text-sm font-bold text-foreground">
            {name}
          </span>
          <span className="block text-[11px] font-medium text-primary">
            {roleLabel}
          </span>
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-56 rounded-xl border border-outline-variant bg-surface-lowest p-1.5 shadow-xl"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-1.5">
            <span className="block truncate text-xs font-bold text-foreground">
              {name}
            </span>
            <span className="block truncate text-[11px] font-normal text-on-surface-variant">
              {user.email}
            </span>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-outline-variant" />

          <DropdownMenuItem
            render={<Link href={dashboardPath(dashboardRole, "profile")} />}
            className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground focus:bg-surface-low focus:text-primary"
          >
            <CircleUserRound size={16} strokeWidth={1.9} aria-hidden="true" />
            My Profile
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link href={dashboardPath(dashboardRole)} />}
            className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground focus:bg-surface-low focus:text-primary"
          >
            <LayoutDashboard size={16} strokeWidth={1.9} aria-hidden="true" />
            Dashboard
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-outline-variant" />

        <SignOutButton className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-danger transition-colors hover:bg-danger/10">
          <LogOut size={16} strokeWidth={1.9} aria-hidden="true" />
          Logout
        </SignOutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
