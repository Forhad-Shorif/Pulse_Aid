"use client";

import Link from "next/link";
import {
  CalendarClock,
  Droplet,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  Save,
  Search,
  Trash2,
  X,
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
  LoadingPanel,
  PageHeader,
  Pagination,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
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
  deleteBloodRequest,
  getMyRequests,
  updateBloodRequest,
} from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import {
  getDistrictByName,
  getDistrictById,
} from "@/lib/constants/districts";
import {
  getUpazilaById,
  getUpazilaByName,
  isValidUpazilaForDistrict,
} from "@/lib/constants/upazilas";
import type { BloodRequest } from "@/lib/types/blood-request";

type StatusTab = "all" | "pending" | "in_progress" | "done" | "canceled";

const STATUS_TABS: { label: string; value: StatusTab }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const PAGE_LIMIT = 8;

function locationsLabel(request: BloodRequest): string {
  return [request.district, request.upazila].filter(Boolean).join(", ") || "—";
}

// Backend records store district/upazila names; editing needs the matching
// stable ids so the dependent selects open on the saved location.
function locationIdsForRequest(request: BloodRequest | null) {
  const district = request?.district
    ? getDistrictByName(request.district)
    : undefined;
  const upazila = request?.upazila
    ? getUpazilaByName(request.upazila, district?.id)
    : undefined;
  return {
    districtId: district?.id ?? "",
    upazilaId: upazila?.id ?? "",
  };
}

function dateTimeLabel(request: BloodRequest): string {
  const date = request.donationDate ? request.donationDate.slice(0, 10) : "";
  const time = request.donationTime ? request.donationTime.slice(0, 5) : "";
  return [date, time].filter(Boolean).join(" · ") || "—";
}

// Edit modal keeps only fields allowed by Docs 14; requester identity and
// status are never sent from the client edit form.
function EditRequestDialog({
  request,
  open,
  onOpenChange,
  onUpdated,
}: {
  request: BloodRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: () => void;
}) {
  const [form, setForm] = useState(() => {
    const location = locationIdsForRequest(request);
    return {
      recipientName: request?.recipientName ?? "",
      districtId: location.districtId,
      upazilaId: location.upazilaId,
      donationDate: request?.donationDate?.slice(0, 10) ?? "",
      donationTime: request?.donationTime?.slice(0, 5) ?? "",
    };
  });
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!request) return null;

  function setField(key: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!request || isSaving) return;

    if (form.recipientName.trim().length < 2) {
      setError("Please enter the recipient name.");
      return;
    }
    if (!isValidUpazilaForDistrict(form.districtId, form.upazilaId)) {
      setError("Please select a valid district and upazila.");
      return;
    }
    if (
      form.donationDate &&
      new Date(`${form.donationDate}T00:00:00+06:00`).getTime() <
        new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) + "T00:00:00+06:00").getTime()
    ) {
      setError("Donation date cannot be in the past.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await updateBloodRequest(request.id, {
        recipientName: form.recipientName.trim(),
        recipientDistrict: getDistrictById(form.districtId)?.name ?? "",
        recipientUpazila: getUpazilaById(form.upazilaId)?.name ?? "",
        donationDate: form.donationDate,
        donationTime: form.donationTime,
      });
      onOpenChange(false);
      onUpdated();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not update the request. Please try again.",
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
        className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-6 py-5 text-left">
          <DialogTitle className="font-heading text-lg font-bold">
            Edit Donation Request
          </DialogTitle>
          <DialogDescription className="text-xs text-on-surface-variant">
            Update recipient and schedule details. Requester identity is locked.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-y-auto">
          <div className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">Recipient Name</span>
              <input
                type="text"
                value={form.recipientName}
                onChange={(event) => setField("recipientName", event.target.value)}
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">District</span>
              <DistrictSelect
                value={form.districtId}
                onChange={(nextDistrictId) =>
                  setForm((previous) => ({
                    ...previous,
                    districtId: nextDistrictId,
                    upazilaId: "",
                  }))
                }
                placeholder="Select district"
                className={dashboardSelectClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Upazila</span>
              <UpazilaSelect
                districtId={form.districtId}
                value={form.upazilaId}
                onChange={(nextUpazilaId) =>
                  setField("upazilaId", nextUpazilaId)
                }
                placeholder="Select upazila"
                className={dashboardSelectClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Donation Date</span>
              <input
                type="date"
                value={form.donationDate}
                onChange={(event) => setField("donationDate", event.target.value)}
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">Donation Time</span>
              <input
                type="time"
                value={form.donationTime}
                onChange={(event) => setField("donationTime", event.target.value)}
                className={dashboardInputClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger sm:col-span-2"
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
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="pulse-btn inline-flex h-10 items-center gap-1.5 px-5 text-sm font-semibold disabled:opacity-65"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MyRequestsPage() {
  const [status, setStatus] = useState<StatusTab>("all");
  const [bloodGroup, setBloodGroup] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<BloodRequest | null>(null);
  const [deleting, setDeleting] = useState<BloodRequest | null>(null);

  const queryKey = `my-requests:${status}:${bloodGroup}:${appliedSearch}:${page}`;
  const query = useApiQuery(queryKey, (signal) =>
    getMyRequests(
      {
        status: status === "all" ? undefined : status,
        bloodGroup: bloodGroup || undefined,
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

  function changeTab(next: StatusTab) {
    setStatus(next);
    setPage(1);
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchDraft.trim());
    setPage(1);
  }

  return (
    <>
      <PageHeader
        icon={Droplet}
        title="My Donation Requests"
        description="Filter by status, manage in-progress donations, or update request details."
        action={
          <Link
            href="/dashboard/donors/create-donation-request"
            className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <PlusCircle className="size-4" aria-hidden="true" />
            Create Request
          </Link>
        }
      />

      <div className="flex flex-col gap-3">
        <FilterTabs
          ariaLabel="Filter requests by status"
          options={STATUS_TABS}
          value={status}
          onChange={changeTab}
        />

        <form
          onSubmit={applyFilters}
          className={`${dashboardCardClass} grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12`}
        >
          <label className="relative sm:col-span-7">
            <span className="sr-only">Search requests</span>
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
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container sm:col-span-2"
          >
            Apply
          </button>
        </form>
      </div>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No donation requests yet"
          description={
            appliedSearch || bloodGroup || status !== "all"
              ? "No donation requests match the selected filters."
              : "Create a request when a patient needs blood; compatible donors nearby will be able to respond."
          }
          action={
            <Link
              href="/dashboard/donors/create-donation-request"
              className="pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              Create First Request
            </Link>
          }
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">Recipient</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((request) => (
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
                    <td className="px-4 py-3 text-on-surface-variant">
                      {locationsLabel(request)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                      {dateTimeLabel(request)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-surface-container px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                        {request.bloodGroup || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {request.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditing(request)}
                              aria-label={`Edit request for ${request.recipientName}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs font-semibold text-foreground hover:bg-surface-low"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleting(request)}
                              aria-label={`Delete request for ${request.recipientName}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-on-surface-variant">
                            Locked by status
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="flex flex-col divide-y divide-outline-variant md:hidden">
            {items.map((request) => (
              <li key={request.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {request.recipientName || "Unnamed recipient"}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {request.hospitalName || "Hospital not specified"}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {locationsLabel(request)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    {dateTimeLabel(request)}
                  </span>
                  <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono font-semibold text-primary">
                    {request.bloodGroup || "—"}
                  </span>
                </div>
                {request.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(request)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest text-xs font-semibold text-foreground"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(request)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 text-xs font-semibold text-danger"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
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

      {editing && (
        <EditRequestDialog
          key={editing.id}
          request={editing}
          open={Boolean(editing)}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          onUpdated={query.refetch}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete donation request?"
        description={
          deleting
            ? `Are you sure you want to delete the blood donation request for ${deleting.recipientName || "this recipient"}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Confirm Delete"
        onConfirm={async () => {
          if (!deleting) return;
          await deleteBloodRequest(deleting.id);
          query.refetch();
        }}
      />
    </>
  );
}
