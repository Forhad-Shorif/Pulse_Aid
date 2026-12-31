"use client";

import Link from "next/link";
import {
  CalendarClock,
  Droplet,
  Eye,
  Loader2,
  Lock,
  MapPin,
  Search,
  Trash2,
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
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  deleteAdminRequest,
  getAdminRequests,
  getAllRequests,
  updateAdminRequestStatus,
  updateRequestStatus,
} from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import type {
  BloodRequest,
  RequestStatus,
} from "@/lib/types/blood-request";

type StatusTab = "all" | RequestStatus;

const TABS: { label: string; value: StatusTab }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

// Admin can move any active request to a new status; terminal states stay
// closed because reopening done/canceled requests is rejected by the backend.
const ADMIN_STATUS_OPTIONS: { label: string; value: RequestStatus }[] = [
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const PAGE_LIMIT = 8;

function dateTimeLabel(request: BloodRequest): string {
  const date = request.donationDate ? request.donationDate.slice(0, 10) : "";
  const time = request.donationTime ? request.donationTime.slice(0, 5) : "";
  return [date, time].filter(Boolean).join(" · ") || "—";
}

function donorLabel(request: BloodRequest): string {
  return (
    [request.donorName, request.donorPhone || request.donorEmail]
      .filter(Boolean)
      .join(" · ") || "Not assigned"
  );
}

type RequestAction = {
  label: string;
  target: RequestStatus;
  tone: "default" | "danger";
};

// Only volunteers can advance the request workflow, and only an in-progress
// request can move to done/canceled. Pending requests await a donor accept.
function nextStatusActions(
  status: string,
  role: "admin" | "volunteer",
): RequestAction[] {
  if (role !== "volunteer" || status !== "in_progress") return [];
  return [
    { label: "Mark Done", target: "done", tone: "default" },
    { label: "Cancel", target: "canceled", tone: "danger" },
  ];
}

// Explains why a row has no status buttons without exposing hidden powers.
function statusHint(status: string): string {
  if (status === "pending") return "Awaiting donor";
  if (status === "done") return "Completed";
  if (status === "canceled") return "Closed";
  return "";
}

// What: shared all-blood-requests view used by admin and volunteer portals.
// Why: both roles share one request queue while admin receives extra user/delete controls.
// How: takes the fixed portal role from its role wrapper; backend still authorizes mutations.
export function AllBloodRequestsView({
  role,
}: {
  role: "admin" | "volunteer";
}) {
  const [status, setStatus] = useState<StatusTab>("all");
  const [bloodGroup, setBloodGroup] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<BloodRequest | null>(null);

  const isAdmin = role === "admin";

  // Admin queue uses the moderation endpoint; volunteers use the staff queue.
  const query = useApiQuery(
    `all-requests:${role}:${status}:${bloodGroup}:${appliedSearch}:${page}`,
    (signal) => {
      const filters = {
        status: status === "all" ? undefined : status,
        bloodGroup: bloodGroup || undefined,
        search: appliedSearch || undefined,
        page,
        limit: PAGE_LIMIT,
      };
      return isAdmin
        ? getAdminRequests(filters, signal)
        : getAllRequests(filters, signal);
    },
  );

  const items = query.data?.items ?? [];
  const meta = query.data?.meta;
  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  function changeTab(next: StatusTab) {
    setStatus(next);
    setPage(1);
    setActionError(null);
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchDraft.trim());
    setPage(1);
    setActionError(null);
  }

  async function handleStatusChange(request: BloodRequest, target: RequestStatus) {
    if (busyId) return;
    setBusyId(request.id);
    setActionError(null);
    try {
      // Admin updates go through the audited moderation endpoint so donation
      // commitments stay consistent inside the server transaction.
      await (isAdmin
        ? updateAdminRequestStatus(request.id, target)
        : updateRequestStatus(request.id, target));
      query.refetch();
    } catch (caught) {
      setActionError(
        getErrorMessage(
          caught,
          "Could not update the request status. Please try again.",
        ),
      );
      // A 409 means another actor changed the request; refresh the queue.
      if (caught instanceof ApiError && caught.status === 409) {
        query.refetch();
      }
    } finally {
      setBusyId(null);
    }
  }

  // Admin status control: active requests can move within the allowed workflow,
  // while terminal done/canceled requests stay read-only.
  function renderAdminStatusControl(request: BloodRequest, busy: boolean) {
    if (request.status === "done" || request.status === "canceled") {
      return (
        <span className="text-xs text-on-surface-variant">
          {statusHint(request.status)}
        </span>
      );
    }

    return (
      <label>
        <span className="sr-only">
          Update status for {request.recipientName || "this request"}
        </span>
        <select
          value={request.status}
          disabled={busy}
          onChange={(event) => {
            const next = event.target.value as RequestStatus;
            if (next !== request.status) {
              void handleStatusChange(request, next);
            }
          }}
          className="h-8 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
        >
          {ADMIN_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <>
      <PageHeader
        icon={Droplet}
        title="All Blood Donation Requests"
        description={
          isAdmin
            ? "Full administrative oversight of every blood donation request across the platform. Filter by status, update progress, or remove requests."
            : "Filter requests and update donation statuses as donors complete or cancel scheduled donations."
        }
        action={
          !isAdmin ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
              <Lock className="size-3.5" aria-hidden="true" />
              Status Update Only
            </span>
          ) : undefined
        }
      />

      <FilterTabs
        ariaLabel="Filter all requests by status"
        options={TABS}
        value={status}
        onChange={changeTab}
      />

      <form
        onSubmit={applyFilters}
        className={`${dashboardCardClass} grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12`}
      >
        <label className="relative sm:col-span-7">
          <span className="sr-only">Search all requests</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search recipient, hospital, or district..."
            className={`${dashboardInputClass} pl-9`}
          />
        </label>

        <label className="sm:col-span-3">
          <span className="sr-only">Filter by blood group</span>
          <select
            value={bloodGroup}
            onChange={(event) => {
              setBloodGroup(event.target.value);
              setPage(1);
            }}
            className={dashboardSelectClass}
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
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

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger sm:px-4 sm:py-3 sm:text-sm"
        >
          {actionError}
        </p>
      )}

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No blood donation requests found"
          description={
            appliedSearch || bloodGroup || status !== "all"
              ? "No blood donation requests match your filter."
              : "Verified requests from the platform will appear here for coordination."
          }
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">Recipient</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Donor Info</th>
                  <th className="px-4 py-3 text-right font-semibold">Status Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((request) => {
                  const actions = nextStatusActions(request.status, role);
                  const hint = statusHint(request.status);
                  const busy = busyId === request.id;
                  return (
                    <tr
                      key={request.id}
                      className="border-b border-outline-variant/70 last:border-b-0"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">
                          {request.recipientName || "Unnamed recipient"}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          {request.hospitalName || "Hospital not specified"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs leading-snug text-on-surface-variant">
                        <span className="block font-medium text-foreground">
                          {request.upazila || "—"}
                        </span>
                        <span className="block">
                          {request.district || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                        {dateTimeLabel(request)}
                      </td>
                      <td className="px-4 py-3">
                        <div
                          className={
                            isAdmin
                              ? "flex flex-col items-start gap-1"
                              : "flex items-center gap-2"
                          }
                        >
                          <span className="rounded-full bg-surface-container px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                            {request.bloodGroup || "—"}
                          </span>
                          <Link
                            href={`/donation-requests/${encodeURIComponent(request.id)}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={request.status} />
                      </td>
                      <td className="max-w-44 truncate px-4 py-3 text-xs text-on-surface-variant">
                        {donorLabel(request)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {busy && (
                            <Loader2
                              className="size-4 animate-spin text-primary"
                              aria-hidden="true"
                            />
                          )}
                          {isAdmin
                            ? renderAdminStatusControl(request, busy)
                            : !busy &&
                              actions.map((action) => (
                                <button
                                  key={action.target}
                                  type="button"
                                  onClick={() => handleStatusChange(request, action.target)}
                                  className={
                                    action.tone === "danger"
                                      ? "inline-flex h-8 items-center rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10"
                                      : "inline-flex h-8 items-center rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground hover:bg-surface-low"
                                  }
                                >
                                  {action.label}
                                </button>
                              ))}
                          {!isAdmin && !busy && actions.length === 0 && hint && (
                            <span className="text-xs text-on-surface-variant">{hint}</span>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setDeleting(request)}
                              aria-label={`Delete request for ${request.recipientName}`}
                              className="grid size-8 place-items-center rounded-lg border border-danger/25 bg-danger/5 text-danger hover:bg-danger/10 disabled:opacity-50"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          )}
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
            {items.map((request) => {
              const actions = nextStatusActions(request.status, role);
              const hint = statusHint(request.status);
              const busy = busyId === request.id;
              return (
                <li
                  key={request.id}
                  className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-lowest p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-bold text-foreground">
                        {request.recipientName || "Unnamed recipient"}
                      </p>
                      <p className="line-clamp-1 text-[11px] text-on-surface-variant">
                        {request.hospitalName || "Hospital not specified"}
                      </p>
                    </div>
                    <StatusBadge
                      status={request.status}
                      className="px-2 py-0.5 text-[10px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-on-surface-variant">
                    <span className="inline-flex items-start gap-1">
                      <MapPin
                        className="mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="flex flex-col leading-tight">
                        <span className="font-medium text-foreground">
                          {request.upazila || "—"}
                        </span>
                        <span>{request.district || "—"}</span>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <CalendarClock className="size-3.5" aria-hidden="true" />
                      {dateTimeLabel(request)}
                    </span>
                    <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono font-semibold text-primary">
                      {request.bloodGroup || "—"}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-on-surface-variant">
                    Donor: {donorLabel(request)}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-outline-variant/70 pt-2">
                    <Link
                      href={`/donation-requests/${encodeURIComponent(request.id)}`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      View
                    </Link>
                    {busy && (
                      <Loader2
                        className="size-4 animate-spin text-primary"
                        aria-hidden="true"
                      />
                    )}
                    {isAdmin
                      ? renderAdminStatusControl(request, busy)
                      : !busy &&
                        actions.map((action) => (
                          <button
                            key={action.target}
                            type="button"
                            onClick={() => handleStatusChange(request, action.target)}
                            className={
                              action.tone === "danger"
                                ? "inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-danger/25 bg-danger/5 px-3 text-[11px] font-semibold text-danger"
                                : "inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-3 text-[11px] font-semibold text-foreground"
                            }
                          >
                            {action.label}
                          </button>
                        ))}
                    {!isAdmin && !busy && actions.length === 0 && hint && (
                      <span className="text-xs font-medium text-on-surface-variant">
                        {hint}
                      </span>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleting(request)}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 px-3 text-[11px] font-semibold text-danger disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    )}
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

      {isAdmin && (
        <ConfirmDialog
          open={Boolean(deleting)}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          title="Delete donation request?"
          description={
            deleting
              ? `Are you sure you want to delete the blood donation request for ${deleting.recipientName || "this recipient"}? Any active donor commitment will be canceled and this request will be hidden from the queue.`
              : ""
          }
          confirmLabel="Confirm Delete"
          onConfirm={async () => {
            if (!deleting) return;
            try {
              await deleteAdminRequest(deleting.id);
              query.refetch();
            } catch (caught) {
              // A 409 stale state refreshes the queue while the dialog shows why.
              if (caught instanceof ApiError && caught.status === 409) {
                query.refetch();
              }
              throw caught;
            }
          }}
        />
      )}
    </>
  );
}
