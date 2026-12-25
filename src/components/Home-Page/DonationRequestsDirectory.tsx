"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplet,
  LayoutGrid,
  MapPin,
  RefreshCw,
  Search,
  Table2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { useApiQuery } from "@/hooks/useApiQuery";
import { getAllRequests } from "@/lib/api/Dashboard_Api";
import { DistrictSelect } from "@/components/shared/LocationSelects";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import { getDistrictName } from "@/lib/constants/districts";
import type { BloodGroup } from "@/lib/types/blood-group";
import type { BloodRequest } from "@/lib/types/blood-request";
import { buildRequestAddress } from "@/lib/utils/address";
import { copyToClipboard } from "@/lib/utils/clipboard";
import {
  formatDateValue,
  formatTimeValue,
  getRequestUrgency,
} from "@/lib/utils/date";
import { showToast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";

const PAGE_LIMIT = 9;

const selectClass =
  "h-11 w-full rounded-xl border border-outline-variant bg-surface-lowest px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 sm:w-auto";

const secondaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45";

const urgencyTone: Record<"urgent" | "soon" | "normal", string> = {
  urgent: "bg-danger/10 text-danger",
  soon: "bg-warning-container text-on-warning-container",
  normal: "bg-surface-container text-on-surface-variant",
};

// Shows only upazila on top and district below in listing cards/tables.
function LocationLines({ request }: { request: BloodRequest }) {
  return (
    <span className="flex flex-col leading-snug">
      <span className="font-medium text-foreground">
        {request.upazila || "—"}
      </span>
      <span>{request.district || "—"}</span>
    </span>
  );
}

function DirectoryCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col justify-between gap-5 rounded-2xl border border-outline-variant bg-surface-lowest p-5"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-2/3 rounded bg-surface-container" />
            <span className="h-3 w-1/2 rounded bg-surface-low" />
          </div>
          <span className="h-7 w-12 rounded-full bg-surface-container" />
        </div>
        <span className="h-3 w-3/4 rounded bg-surface-low" />
        <span className="h-3 w-1/2 rounded bg-surface-low" />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
        <span className="h-6 w-24 rounded-full bg-surface-low" />
        <span className="h-9 w-28 rounded-lg bg-surface-container" />
      </div>
    </div>
  );
}

function DirectoryTableSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-lowest p-5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <span key={index} className="h-11 rounded-lg bg-surface-low" />
      ))}
    </div>
  );
}

// What: public pending-request directory backed by `GET /requests?status=pending`.
// Why: patients, volunteers and donors need one filterable index of active
// requests with instant cards/table switch and shareable detail links.
// How: server-filtered by blood group/district and paginated; loading, error,
// empty-filter and empty-data states stay inside the results area so controls
// remain usable. Copy address and detail navigation never mutate server data.
export function DonationRequestsDirectory() {
  const [bloodGroup, setBloodGroup] = useState<"all" | BloodGroup>("all");
  const [district, setDistrict] = useState<string>("all");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);

  const queryKey = `public:donation-requests:${bloodGroup}:${district}:${page}`;
  const query = useApiQuery(queryKey, (signal) =>
    getAllRequests(
      {
        status: "pending",
        bloodGroup: bloodGroup === "all" ? undefined : bloodGroup,
        // API query params still use the display name; the select state stays
        // on the stable district id.
        district: district === "all" ? undefined : getDistrictName(district),
        page,
        limit: PAGE_LIMIT,
      },
      signal,
    ),
  );

  const items = useMemo(() => query.data?.items ?? [], [query.data]);
  const meta = query.data?.meta;
  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;
  const hasFilters = bloodGroup !== "all" || district !== "all";
  const visiblePage = meta?.page ?? page;
  const rangeStart = items.length > 0 ? (visiblePage - 1) * (meta?.limit ?? PAGE_LIMIT) + 1 : 0;
  const rangeEnd = items.length > 0 ? rangeStart + items.length - 1 : 0;

  function changeBloodGroup(next: "all" | BloodGroup) {
    setBloodGroup(next);
    setPage(1);
  }

  function changeDistrict(next: string) {
    setDistrict(next);
    setPage(1);
  }

  function resetFilters() {
    setBloodGroup("all");
    setDistrict("all");
    setPage(1);
  }

  // Keeps pagination interactions from leaving the user scrolled past results.
  function changePage(nextPage: number) {
    setPage(nextPage);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleCopyAddress(request: BloodRequest) {
    const text = buildRequestAddress(request);
    if (!text) {
      showToast.error("No hospital address available to copy.");
      return;
    }
    const copied = await copyToClipboard(text);
    if (copied) showToast.success("Hospital address copied");
    else showToast.error("Could not copy the address. Please copy it manually.");
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-12 lg:py-14">
      <div className="flex flex-col gap-8">
        {/* Page header + filters */}
        <header className="flex flex-col justify-between gap-6 border-b border-outline-variant pb-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
              Pending blood donation requests
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant md:text-base">
              All active requests currently awaiting a voluntary donor. Select
              any request to inspect hospital details and confirm donation.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <select
                aria-label="Filter by blood group"
                value={bloodGroup}
                onChange={(event) =>
                  changeBloodGroup(event.target.value as "all" | BloodGroup)
                }
                className={`${selectClass} font-mono`}
              >
                <option value="all">All Blood Groups</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>

              <DistrictSelect
                value={district}
                onChange={changeDistrict}
                includeAll
                allLabel="All Districts"
                ariaLabel="Filter by district"
                className={selectClass}
              />
            </div>

            {/* Cards / Table view switch */}
            <div
              role="group"
              aria-label="Switch view mode"
              className="inline-flex w-fit shrink-0 rounded-xl border border-outline-variant bg-surface-lowest p-1"
            >
              <button
                type="button"
                aria-pressed={view === "cards"}
                onClick={() => setView("cards")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
                  view === "cards"
                    ? "bg-primary text-primary-foreground"
                    : "text-on-surface-variant hover:text-foreground",
                )}
              >
                <LayoutGrid className="size-4" aria-hidden="true" />
                Cards
              </button>
              <button
                type="button"
                aria-pressed={view === "table"}
                onClick={() => setView("table")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
                  view === "table"
                    ? "bg-primary text-primary-foreground"
                    : "text-on-surface-variant hover:text-foreground",
                )}
              >
                <Table2 className="size-4" aria-hidden="true" />
                Table
              </button>
            </div>
          </div>
        </header>

        <div ref={resultsRef} className="scroll-mt-24">
          {query.isLoading ? (
            <div
              aria-busy="true"
              aria-label="Loading pending blood donation requests"
            >
              {view === "cards" ? (
                <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <DirectoryCardSkeleton key={index} />
                  ))}
                </div>
              ) : (
                <DirectoryTableSkeleton />
              )}
            </div>
          ) : query.error ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-2xl border border-danger/25 bg-danger/5 px-6 py-12 text-center"
            >
              <span className="grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
                <AlertCircle className="size-5" aria-hidden="true" />
              </span>
              <div className="max-w-md">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Could not load pending requests
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                  {query.error}
                </p>
              </div>
              <button
                type="button"
                onClick={query.refetch}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try Again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
                {hasFilters ? (
                  <Search className="size-5" aria-hidden="true" />
                ) : (
                  <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
                )}
              </span>
              <div className="max-w-md">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  {hasFilters
                    ? "No pending requests match your filter"
                    : "No pending requests listed right now"}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                  {hasFilters
                    ? "Try clearing the district or blood group filter to view all active requests."
                    : "New verified hospital requests will appear here as soon as they are posted. You can still search available donors by blood group and district."}
                </p>
              </div>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="pulse-btn inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold"
                >
                  Reset Filters
                </button>
              ) : (
                <Link
                  href="/search-donors"
                  className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
                >
                  <Search className="size-4" aria-hidden="true" />
                  Search Donors
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Result summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
                <p>
                  Showing <span className="font-semibold text-foreground">{rangeStart}</span>
                  –<span className="font-semibold text-foreground">{rangeEnd}</span>{" "}
                  of{" "}
                  <span className="font-semibold text-foreground">
                    {meta?.total ?? items.length}
                  </span>{" "}
                  pending {meta?.total === 1 ? "request" : "requests"}
                </p>
                <p className="inline-flex items-center gap-1.5">
                  <span className="inline-block size-1.5 rounded-full bg-warning" aria-hidden="true" />
                  Awaiting voluntary donors
                </p>
              </div>

              {view === "cards" ? (
                <section
                  aria-label="Pending requests cards"
                  className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                  {items.map((request) => {
                    const urgency = getRequestUrgency(request.donationDate);
                    return (
                      <article
                        key={request.id}
                        className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-5 transition-colors hover:border-primary/40 sm:p-6"
                      >
                        <div className="flex flex-col gap-4">
                          <header className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h2 className="truncate font-heading text-lg font-bold text-foreground">
                                {request.recipientName || "Blood request"}
                              </h2>
                              <p className="mt-0.5 truncate text-xs text-on-surface-variant">
                                {request.hospitalName || "Hospital not specified"}
                              </p>
                            </div>
                            {request.bloodGroup && (
                              <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-3 py-1 font-mono text-xs font-semibold text-primary">
                                {request.bloodGroup}
                              </span>
                            )}
                          </header>

                          <div className="flex flex-col gap-2 text-sm text-on-surface-variant">
                            <span className="inline-flex items-start gap-2">
                              <MapPin
                                className="mt-0.5 size-4 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <LocationLines request={request} />
                            </span>
                            <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums">
                              <CalendarClock
                                className="size-4 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              {formatDateValue(request.donationDate)} •{" "}
                              {formatTimeValue(request.donationTime)}
                            </span>
                          </div>
                        </div>

                        <footer className="flex items-center justify-between gap-2 border-t border-outline-variant pt-4">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                              urgencyTone[urgency.tone],
                            )}
                          >
                            {urgency.label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyAddress(request)}
                              aria-label={`Copy hospital address for ${request.recipientName || "this request"}`}
                              title="Copy hospital address"
                              className="grid size-9 place-items-center rounded-lg border border-outline-variant text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary"
                            >
                              <Copy className="size-4" aria-hidden="true" />
                            </button>
                            <Link
                              href={`/donation-requests/${encodeURIComponent(request.id)}`}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30"
                            >
                              View Details
                              <ArrowRight className="size-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </footer>
                      </article>
                    );
                  })}
                </section>
              ) : (
                <section
                  aria-label="Pending requests table"
                  className="w-full overflow-x-auto rounded-2xl border border-outline-variant bg-surface-lowest"
                >
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead className="border-b border-outline-variant bg-surface-low">
                      <tr className="text-[11px] tracking-wide text-on-surface-variant uppercase">
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Recipient Name
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Location
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Blood Group
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Date
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Time
                        </th>
                        <th scope="col" className="px-4 py-3 text-right font-semibold">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {items.map((request) => (
                        <tr
                          key={request.id}
                          className="transition-colors hover:bg-surface-low"
                        >
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-foreground">
                              {request.recipientName || "Blood request"}
                            </p>
                            <p className="text-xs text-on-surface-variant">
                              {request.hospitalName || "Hospital not specified"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-on-surface-variant">
                            <LocationLines request={request} />
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                              {request.bloodGroup || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant tabular-nums">
                            {formatDateValue(request.donationDate)}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant tabular-nums">
                            {formatTimeValue(request.donationTime)}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <Link
                              href={`/donation-requests/${encodeURIComponent(request.id)}`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30"
                            >
                              View Details
                              <ArrowRight className="size-3.5" aria-hidden="true" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}

              {/* Server-driven pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Pending requests pagination"
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <p className="text-xs text-on-surface-variant">
                    Page {visiblePage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => changePage(page - 1)}
                      className={secondaryBtn}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => changePage(page + 1)}
                      className={secondaryBtn}
                    >
                      Next
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
