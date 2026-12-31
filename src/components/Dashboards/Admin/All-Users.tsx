"use client";

import Link from "next/link";
import {
  Eye,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  EmptyState,
  ErrorState,
  FilterTabs,
  getErrorMessage,
  LoadingPanel,
  PageHeader,
  Pagination,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
} from "@/lib/api/Dashboard_Api";
import {
  ASSIGNABLE_ROLE_OPTIONS,
  normalizeRole,
  ROLE_LABELS,
  toAssignableRole,
} from "@/lib/constants/roles";
import type { AdminUser } from "@/lib/types/admin-user";
import type { AssignableRole } from "@/lib/types/auth-user";

type StatusTab = "all" | "active" | "blocked";

const STATUS_TABS: { label: string; value: StatusTab }[] = [
  { label: "All Users", value: "all" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
];

const ROLE_OPTIONS: { label: string; value: "" | AssignableRole }[] = [
  { label: "All Roles", value: "" },
  ...ASSIGNABLE_ROLE_OPTIONS,
];

const PAGE_LIMIT = 8;

function roleLabel(role: string): string {
  const normalized = normalizeRole(role);
  return normalized ? ROLE_LABELS[normalized] : "Donor";
}

// Role-change modal: explicit confirmation + API error text (e.g. last admin).
function RoleChangeDialog({
  user,
  open,
  onOpenChange,
  onSaved,
}: {
  user: AdminUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const currentRole = toAssignableRole(user?.role ?? "donors");
  const [nextRole, setNextRole] = useState<AssignableRole>(currentRole);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  async function handleConfirm() {
    if (!user || isSaving) return;
    if (nextRole === currentRole) {
      setError("Please select a different role before confirming.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await updateUserRole(user.id, nextRole);
      onOpenChange(false);
      onSaved();
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "Could not change the user role. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSaving) onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
      >
        <div className="flex flex-col items-center gap-2.5 px-4 pt-5 pb-4 text-center sm:gap-3 sm:px-6 sm:pt-7 sm:pb-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-container text-primary sm:size-12">
            <UserCog className="size-4.5 sm:size-5" aria-hidden="true" />
          </span>
          <DialogHeader className="items-center gap-1 text-center sm:gap-1.5">
            <DialogTitle className="font-heading text-base font-bold text-foreground sm:text-lg">
              Change user role?
            </DialogTitle>
            <DialogDescription className="max-w-xs text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Update permissions for {user.name || user.email || "this user"}.
              Role changes take effect on their next API request.
            </DialogDescription>
          </DialogHeader>

          <label className="flex w-full flex-col gap-1 text-left sm:gap-1.5">
            <span className="text-[11px] font-semibold text-foreground sm:text-xs">New Role</span>
            <select
              value={nextRole}
              onChange={(event) => {
                setNextRole(event.target.value as AssignableRole);
                setError(null);
              }}
              className={dashboardSelectClass}
            >
              {ASSIGNABLE_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {error && (
            <p
              role="alert"
              className="w-full rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-4 py-3 sm:px-6 sm:py-4">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-lg border border-outline-variant bg-surface-lowest px-3 text-xs font-semibold text-foreground hover:bg-surface-container disabled:opacity-50 sm:h-10 sm:px-4 sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSaving || nextRole === currentRole}
            onClick={handleConfirm}
            className="pulse-btn inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
          >
            {isSaving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {isSaving ? "Updating..." : "Confirm Role Change"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AllUsersPage() {
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [roleFilter, setRoleFilter] = useState<"" | AssignableRole>("");
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);

  const query = useApiQuery(
    `admin-users:${statusTab}:${roleFilter}:${appliedSearch}:${page}`,
    (signal) =>
      getAdminUsers(
        {
          status: statusTab === "all" ? undefined : statusTab,
          role: roleFilter || undefined,
          search: appliedSearch || undefined,
          page,
          limit: PAGE_LIMIT,
        },
        signal,
      ),
  );

  const items = query.data?.items ?? [];
  const meta = query.data?.meta;
  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchDraft.trim());
    setPage(1);
  }

  return (
    <>
      <PageHeader
        icon={Users}
        title="All Users"
        description="Manage registered donors, volunteers, and administrators. Filter by status or role to update permissions."
      />

      <FilterTabs
        ariaLabel="Filter users by account status"
        options={STATUS_TABS}
        value={statusTab}
        onChange={(next) => {
          setStatusTab(next);
          setPage(1);
        }}
      />

      <form
        onSubmit={applyFilters}
        className={`${dashboardCardClass} grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12`}
      >
        <label className="relative sm:col-span-7">
          <span className="sr-only">Search users</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search by name or email..."
            className={`${dashboardInputClass} pl-9`}
          />
        </label>

        <label className="sm:col-span-3">
          <span className="sr-only">Filter by role</span>
          <select
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value as "" | AssignableRole);
              setPage(1);
            }}
            className={dashboardSelectClass}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container sm:col-span-2 sm:h-10 sm:text-sm"
        >
          Apply
        </button>
      </form>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No users match the selected filter"
          description="Try a different status, role, or search keyword."
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Blood &amp; Location</th>
                  <th className="px-4 py-3 font-semibold">Role &amp; Status</th>
                  <th className="px-4 py-3 font-semibold">Info</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => {
                  const isBlocked = user.status === "blocked";
                  return (
                    <tr
                      key={user.id}
                      className="border-b border-outline-variant/70 last:border-b-0"
                    >
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {user.name || "Unnamed user"}
                      </td>
                      <td className="px-4 py-3 text-on-surface-variant">
                        {user.email || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5 text-xs leading-snug text-on-surface-variant">
                          <span className="shrink-0 rounded-full bg-surface-container px-2 py-0.5 font-mono font-semibold text-primary">
                            {user.bloodGroup || "—"}
                          </span>
                          <span className="flex flex-col">
                            <span className="font-medium text-foreground">
                              {user.upazila || "—"}
                            </span>
                            <span>{user.district || "—"}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                            {user.isProtected ? (
                              <Lock className="size-3" aria-hidden="true" />
                            ) : (
                              <ShieldCheck className="size-3" aria-hidden="true" />
                            )}
                            {roleLabel(user.role)}
                          </span>
                          <StatusBadge status={user.status} />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/userinfo/${encodeURIComponent(user.id)}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Info
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={user.isProtected}
                            title={
                              user.isProtected
                                ? "Protected owner account"
                                : undefined
                            }
                            onClick={() => setRoleTarget(user)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <UserCog className="size-3.5" aria-hidden="true" />
                            Change Role
                          </button>
                          <button
                            type="button"
                            disabled={user.isProtected}
                            title={
                              user.isProtected
                                ? "Protected owner account"
                                : undefined
                            }
                            onClick={() => setStatusTarget(user)}
                            className={
                              isBlocked
                                ? "inline-flex h-8 items-center rounded-lg border border-success/30 bg-success-container px-2.5 text-xs font-semibold text-on-success-container hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                                : "inline-flex h-8 items-center rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-45"
                            }
                          >
                            {isBlocked ? "Unblock" : "Block"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile/tablet cards: one column on phones, two on tablets */}
          <ul className="grid grid-cols-1 gap-2.5 p-2.5 sm:grid-cols-2 sm:gap-3 sm:p-3 lg:hidden">
            {items.map((user) => {
              const isBlocked = user.status === "blocked";
              return (
                <li
                  key={user.id}
                  className="flex flex-col gap-2.5 rounded-lg border border-outline-variant bg-surface-lowest p-3 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {user.name || "Unnamed user"}
                    </p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {user.email || "—"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {user.isProtected ? (
                        <Lock className="size-3" aria-hidden="true" />
                      ) : (
                        <ShieldCheck className="size-3" aria-hidden="true" />
                      )}
                      {roleLabel(user.role)}
                    </span>
                    <StatusBadge status={user.status} />
                  </div>
                  <div className="flex items-center gap-2.5 text-xs leading-snug text-on-surface-variant">
                    <span className="shrink-0 rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                      {user.bloodGroup || "—"}
                    </span>
                    <span className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {user.upazila || "—"}
                      </span>
                      <span>{user.district || "—"}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    <Link
                      href={`/userinfo/${encodeURIComponent(user.id)}`}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-2 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:text-xs"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      Info
                    </Link>
                    <button
                      type="button"
                      disabled={user.isProtected}
                      title={
                        user.isProtected ? "Protected owner account" : undefined
                      }
                      onClick={() => setRoleTarget(user)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-2 text-[11px] font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-45 sm:text-xs"
                    >
                      <UserCog className="size-3.5" aria-hidden="true" />
                      Change Role
                    </button>
                    <button
                      type="button"
                      disabled={user.isProtected}
                      title={
                        user.isProtected ? "Protected owner account" : undefined
                      }
                      onClick={() => setStatusTarget(user)}
                      className={
                        isBlocked
                          ? "inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-success/30 bg-success-container px-2 text-[11px] font-semibold text-on-success-container disabled:cursor-not-allowed disabled:opacity-45 sm:text-xs"
                          : "inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-danger/25 bg-danger/5 px-2 text-[11px] font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-45 sm:text-xs"
                      }
                    >
                      {isBlocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {meta && (
            <div className="border-t border-outline-variant px-3 py-2.5 sm:px-4 sm:py-3">
              <Pagination
                page={meta.page}
                totalPages={totalPages}
                totalItems={meta.total}
                onPageChange={setPage}
              />
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        tone={statusTarget?.status === "blocked" ? "primary" : "danger"}
        title={
          statusTarget?.status === "blocked"
            ? "Unblock user account?"
            : "Block user account?"
        }
        description={
          statusTarget?.status === "blocked"
            ? `Unblocking ${statusTarget?.name || statusTarget?.email || "this user"} restores their access to PulseAid.`
            : `Blocking ${statusTarget?.name || statusTarget?.email || "this user"} prevents them from logging in, creating requests, or accepting donations. You can unblock them later.`
        }
        confirmLabel={statusTarget?.status === "blocked" ? "Unblock User" : "Block User"}
        onConfirm={async () => {
          if (!statusTarget) return;
          const nextStatus =
            statusTarget.status === "blocked" ? "active" : "blocked";
          await updateUserStatus(statusTarget.id, nextStatus);
          query.refetch();
        }}
      />

      {roleTarget && (
        <RoleChangeDialog
          key={roleTarget.id}
          user={roleTarget}
          open={Boolean(roleTarget)}
          onOpenChange={(open) => {
            if (!open) setRoleTarget(null);
          }}
          onSaved={query.refetch}
        />
      )}
    </>
  );
}
