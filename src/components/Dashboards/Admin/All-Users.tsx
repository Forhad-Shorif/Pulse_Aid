"use client";

import {
  Loader2,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";

import {
  AccessDenied,
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  EmptyState,
  ErrorState,
  FilterTabs,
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
import { ApiError } from "@/lib/api/client";
import {
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
} from "@/lib/api/dashboard";
import { authClient } from "@/lib/auth/client";
import { normalizeRole } from "@/lib/constants/roles";
import type { AdminUser } from "@/lib/types/admin-user";

type StatusTab = "all" | "active" | "blocked";
type AssignableRole = "donor" | "volunteer" | "admin";

const STATUS_TABS: { label: string; value: StatusTab }[] = [
  { label: "All Users", value: "all" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
];

const ROLE_OPTIONS: { label: string; value: string }[] = [
  { label: "All Roles", value: "" },
  { label: "Donor", value: "donor" },
  { label: "Volunteer", value: "volunteer" },
  { label: "Admin", value: "admin" },
];

const PAGE_LIMIT = 8;

const ROLE_LABEL: Record<string, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

const toAssignableRole = (role: string): AssignableRole => {
  const normalized = normalizeRole(role);
  return normalized ?? "donor";
};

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
  const currentRole = toAssignableRole(user?.role ?? "donor");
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
        caught instanceof ApiError
          ? caught.message
          : "Could not change the user role. Please try again.",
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
        <div className="flex flex-col items-center gap-3 px-6 pt-7 pb-5 text-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-container text-primary">
            <UserCog className="size-5" aria-hidden="true" />
          </span>
          <DialogHeader className="items-center gap-1.5 text-center">
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Change user role?
            </DialogTitle>
            <DialogDescription className="max-w-xs text-sm leading-relaxed text-on-surface-variant">
              Update permissions for {user.name || user.email || "this user"}.
              Role changes take effect on their next API request.
            </DialogDescription>
          </DialogHeader>

          <label className="flex w-full flex-col gap-1.5 text-left">
            <span className="text-xs font-semibold text-foreground">New Role</span>
            <select
              value={nextRole}
              onChange={(event) => {
                setNextRole(event.target.value as AssignableRole);
                setError(null);
              }}
              className={dashboardSelectClass}
            >
              <option value="donor">Donor</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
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

        <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSaving || nextRole === currentRole}
            onClick={handleConfirm}
            className="pulse-btn inline-flex h-10 items-center justify-center gap-2 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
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
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const sessionRole = normalizeRole(
    (session?.user as { role?: string } | undefined)?.role,
  );
  // UI-only guard. While auth is not connected yet (no session), allow admin
  // preview; the backend still rejects every unauthorized API call with 403.
  const isAdminPreview = !session?.user || sessionRole === "admin";

  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [roleFilter, setRoleFilter] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);

  const query = useApiQuery(
    isAdminPreview
      ? `admin-users:${statusTab}:${roleFilter}:${appliedSearch}:${page}`
      : null,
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

  if (sessionLoading) return <LoadingPanel rows={5} />;
  if (!isAdminPreview) {
    return (
      <AccessDenied
        requiredRole="admin"
        onGoBack={() => window.history.back()}
      />
    );
  }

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
              setRoleFilter(event.target.value);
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
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container sm:col-span-2"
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
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Blood &amp; Location</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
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
                      <td className="px-4 py-3 text-xs text-on-surface-variant">
                        <span className="mr-1.5 rounded-full bg-surface-container px-2 py-0.5 font-mono font-semibold text-primary">
                          {user.bloodGroup || "—"}
                        </span>
                        {[user.district, user.upazila].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-foreground">
                          <ShieldCheck className="size-3" aria-hidden="true" />
                          {ROLE_LABEL[user.role] || user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRoleTarget(user)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground hover:bg-surface-low"
                          >
                            <UserCog className="size-3.5" aria-hidden="true" />
                            Change Role
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatusTarget(user)}
                            className={
                              isBlocked
                                ? "inline-flex h-8 items-center rounded-lg border border-success/30 bg-success-container px-2.5 text-xs font-semibold text-on-success-container hover:opacity-90"
                                : "inline-flex h-8 items-center rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10"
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

          {/* Mobile cards */}
          <ul className="flex flex-col divide-y divide-outline-variant md:hidden">
            {items.map((user) => {
              const isBlocked = user.status === "blocked";
              return (
                <li key={user.id} className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-foreground">
                        {user.name || "Unnamed user"}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant">
                        {user.email || "—"}
                      </p>
                    </div>
                    <StatusBadge status={user.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                    <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono font-semibold text-primary">
                      {user.bloodGroup || "—"}
                    </span>
                    <span>
                      {[user.district, user.upazila].filter(Boolean).join(", ") || "—"}
                    </span>
                    <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-semibold text-foreground">
                      {ROLE_LABEL[user.role] || user.role}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRoleTarget(user)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest text-xs font-semibold text-foreground"
                    >
                      <UserCog className="size-3.5" aria-hidden="true" />
                      Change Role
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusTarget(user)}
                      className={
                        isBlocked
                          ? "inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-success/30 bg-success-container text-xs font-semibold text-on-success-container"
                          : "inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-danger/25 bg-danger/5 text-xs font-semibold text-danger"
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
            <div className="border-t border-outline-variant px-4 py-3">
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
