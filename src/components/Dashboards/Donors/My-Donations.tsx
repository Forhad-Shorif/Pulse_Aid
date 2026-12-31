"use client";

import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  Search,
  XCircle,
} from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  EmptyState,
  ErrorState,
  FilterTabs,
  LoadingPanel,
  PageHeader,
  Pagination,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  cancelDonationCommitment,
  getMyDonations,
} from "@/lib/api/Dashboard_Api";
import type { DonationRecord } from "@/lib/types/donation";

type DonationTab = "all" | "in_progress" | "done" | "canceled";

const TABS: { label: string; value: DonationTab }[] = [
  { label: "All", value: "all" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const PAGE_LIMIT = 8;

function dateTimeLabel(donation: DonationRecord): string {
  const date = donation.donationDate ? donation.donationDate.slice(0, 10) : "";
  const time = donation.donationTime ? donation.donationTime.slice(0, 5) : "";
  return [date, time].filter(Boolean).join(" · ") || "—";
}

export function MyDonationsPage() {
  const [status, setStatus] = useState<DonationTab>("all");
  const [page, setPage] = useState(1);
  const [releasing, setReleasing] = useState<DonationRecord | null>(null);

  const query = useApiQuery(
    `my-donations:${status}:${page}`,
    (signal) =>
      getMyDonations(
        {
          status: status === "all" ? undefined : status,
          page,
          limit: PAGE_LIMIT,
        },
        signal,
      ),
  );

  const items = query.data?.items ?? [];
  const meta = query.data?.meta;
  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  function changeTab(next: DonationTab) {
    setStatus(next);
    setPage(1);
  }

  return (
    <>
      <PageHeader
        icon={HeartHandshake}
        title="My Donations"
        description="Blood donation requests posted by others that you accepted to fulfill. Coordinate with the requester or review your completed donations."
        action={
          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
          >
            <Search className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
            Browse Requests
          </Link>
        }
      />

      {/* Overview cards: guidance only, no fabricated totals */}
      <section className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => changeTab("in_progress")}
          className={`${dashboardCardClass} flex items-start gap-2 p-2.5 text-left transition-colors hover:border-primary/40 sm:gap-2.5 sm:p-3`}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-info-container text-on-info-container sm:size-9">
            <Clock className="size-4 sm:size-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block font-heading text-[13px] font-bold text-foreground sm:text-sm">
              Upcoming Commitments
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-on-surface-variant sm:leading-relaxed">
              Accepted requests waiting for your donation. Open the In Progress
              filter to review schedule and hospital location.
            </span>
          </span>
        </button>

        <div className={`${dashboardCardClass} flex items-start gap-2 p-2.5 sm:gap-2.5 sm:p-3`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success-container text-on-success-container sm:size-9">
            <CheckCircle2 className="size-4 sm:size-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block font-heading text-[13px] font-bold text-foreground sm:text-sm">
              90-Day Recovery Window
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-on-surface-variant sm:leading-relaxed">
              Maintain the recommended interval between donations. Final
              eligibility is always confirmed by hospital blood bank screening.
            </span>
          </span>
        </div>
      </section>

      <FilterTabs
        ariaLabel="Filter donations by status"
        options={TABS}
        value={status}
        onChange={changeTab}
      />

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No accepted donations yet"
          description={
            status === "all"
              ? "No accepted donations match your current filter. Browse pending requests to commit to donating for a patient."
              : "No accepted donations match your current filter."
          }
          action={
            <Link
              href="/donation-requests"
              className="pulse-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
            >
              <Droplet className="size-3.5 sm:size-4" aria-hidden="true" />
              Browse Requests
            </Link>
          }
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">Recipient</th>
                  <th className="px-4 py-3 font-semibold">Hospital &amp; Location</th>
                  <th className="px-4 py-3 font-semibold">Requester</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((donation) => (
                  <tr
                    key={donation.id}
                    className="border-b border-outline-variant/70 last:border-b-0"
                  >
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {donation.recipientName || "Unnamed recipient"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">
                        {donation.hospitalName || "Hospital not specified"}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {donation.address || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-on-surface-variant">
                      {donation.requesterName || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                      {dateTimeLabel(donation)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-surface-container px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                        {donation.bloodGroup || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={donation.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {donation.status === "in_progress" ? (
                        <button
                          type="button"
                          onClick={() => setReleasing(donation)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" />
                          Release
                        </button>
                      ) : (
                        <span className="text-xs text-on-surface-variant">
                          {donation.status === "done" ? "Completed" : "No actions"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/tablet cards: one column on phones, two on tablets */}
          <ul className="grid grid-cols-1 gap-2.5 p-2.5 sm:grid-cols-2 sm:gap-3 sm:p-3 lg:hidden">
            {items.map((donation) => (
              <li
                key={donation.id}
                className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-lowest p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {donation.recipientName || "Unnamed recipient"}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-on-surface-variant">
                      {donation.hospitalName || "Hospital not specified"}
                    </p>
                  </div>
                  <StatusBadge
                    status={donation.status}
                    className="px-2 py-0.5 text-[10px]"
                  />
                </div>
                <div className="flex flex-col gap-1 text-[11px] leading-snug text-on-surface-variant sm:text-xs">
                  <span className="line-clamp-1">{donation.address || "—"}</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                    {dateTimeLabel(donation)}
                  </span>
                  <span className="truncate">
                    Requester: {donation.requesterName || "—"} · Group:{" "}
                    <strong className="font-mono text-primary">
                      {donation.bloodGroup || "—"}
                    </strong>
                  </span>
                </div>
                {donation.status === "in_progress" && (
                  <button
                    type="button"
                    onClick={() => setReleasing(donation)}
                    className="mt-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 text-xs font-semibold text-danger"
                  >
                    <XCircle className="size-3.5" aria-hidden="true" />
                    Release Commitment
                  </button>
                )}
              </li>
            ))}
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
        open={Boolean(releasing)}
        onOpenChange={(open) => {
          if (!open) setReleasing(null);
        }}
        title="Release donation commitment?"
        description={
          releasing
            ? `If you can no longer donate for ${releasing.recipientName || "this patient"}, canceling will mark your commitment as canceled so another donor can step in.`
            : ""
        }
        confirmLabel="Cancel Donation"
        cancelLabel="Keep Commitment"
        onConfirm={async () => {
          if (!releasing) return;
          await cancelDonationCommitment(releasing.id);
          query.refetch();
        }}
      />
    </>
  );
}
