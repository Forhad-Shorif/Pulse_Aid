"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  Droplet,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { useMemo } from "react";

import { useApiQuery } from "@/hooks/useApiQuery";
import { getAllRequests } from "@/lib/api/Dashboard_Api";

// Formats backend dates for request cards without assuming a fixed raw shape.
function formatDateLabel(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);

  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Dhaka",
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
}

function formatScheduleLabel(date: string, time: string): string {
  return [formatDateLabel(date), time ? time.slice(0, 5) : ""]
    .filter(Boolean)
    .join(" • ") || "Schedule not set";
}

// Skeleton card used while pending requests load.
function RequestCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 md:gap-4 md:rounded-2xl md:p-5"
    >
      <div className="flex animate-pulse flex-col gap-2.5 md:gap-4">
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
      <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5 md:gap-3 md:pt-4">
        <span className="h-6 w-20 rounded-full bg-surface-low" />
        <span className="h-8 w-24 rounded-lg bg-surface-container" />
      </div>
    </div>
  );
}

// What: featured urgent blood request preview from the latest Figma home page.
// Why: shows real verified pending requests and a live need pulse instead of fake cards.
// How: fetches `/requests?status=pending&limit=4` via the shared query hook and
// renders loading, error/retry, empty, and data states with safe public fields only.
export function UrgentRequests() {
  const query = useApiQuery("home:urgent-requests", (signal) =>
    getAllRequests({ status: "pending", page: 1, limit: 4 }, signal),
  );

  const items = useMemo(() => query.data?.items ?? [], [query.data]);

  // Build the live pulse from the fetched pending requests, never from samples.
  const pulse = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const group = item.bloodGroup || "Unknown";
      counts.set(group, (counts.get(group) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([group, count]) => ({
      group,
      count,
    }));
  }, [items]);

  return (
    <section
      id="requests"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 md:py-10"
    >
      <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:gap-4 md:mb-8 md:flex-row md:items-end">
        <div>
          <h2 className="mb-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:mb-1.5 md:text-[32px] md:leading-10">
            Urgent blood requests
          </h2>
          <p className="text-[13px] text-on-surface-variant sm:text-sm md:text-base">
            Verified pending requests from hospitals that need immediate donor
            support.
          </p>
        </div>
        <Link
          href="/donation-requests"
          className="pulse-btn inline-flex shrink-0 items-center justify-center gap-1.5 self-start px-4 py-2 text-xs font-semibold md:gap-2 md:px-6 md:py-3 md:text-sm md:self-auto"
        >
          View all pending requests
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Live Blood Need Pulse derived from fetched pending requests */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:mb-6 md:mb-8 md:gap-4 md:rounded-2xl md:p-4">
        <div className="flex items-center gap-2 md:gap-2.5">
          <Activity className="size-4 text-primary md:size-5" aria-hidden="true" />
          <h3 className="text-xs font-semibold text-foreground md:text-sm">
            Live Blood Need Pulse
          </h3>
        </div>

        {query.isLoading ? (
          <div className="flex flex-wrap items-center gap-2" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <span
                key={item}
                className="h-6 w-20 animate-pulse rounded-full bg-surface-container"
              />
            ))}
          </div>
        ) : pulse.length > 0 ? (
          <ul
            aria-label="Pending requests by blood group"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            {pulse.slice(0, 5).map((entry) => (
              <li
                key={entry.group}
                className="inline-flex items-center gap-1 rounded-full bg-warning-container px-2.5 py-0.5 font-mono text-[10px] font-medium text-on-warning-container sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]"
              >
                <strong>{entry.group}</strong>
                <span>
                  {entry.count} pending {entry.count === 1 ? "request" : "requests"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-on-surface-variant">
            {query.error
              ? "Live pulse unavailable right now."
              : "No pending request pulse right now."}
          </p>
        )}
      </div>

      {query.isLoading ? (
        <div
          aria-label="Loading urgent blood requests"
          aria-busy="true"
          className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-3 md:gap-4 lg:grid-cols-4"
        >
          <RequestCardSkeleton />
          <RequestCardSkeleton />
          <RequestCardSkeleton />
          <RequestCardSkeleton />
        </div>
      ) : query.error ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-danger/25 bg-danger/5 px-6 py-10 text-center"
        >
          <span className="grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
            <RefreshCw className="size-5" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h3 className="font-heading text-lg font-bold text-foreground">
              Could not load urgent requests
            </h3>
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
            <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h3 className="font-heading text-lg font-bold text-foreground">
              No urgent requests listed right now
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
              New verified hospital requests will appear here as soon as they
              are posted. You can still search available donors by blood group
              and district.
            </p>
          </div>
          <Link
            href="/search-donors"
            className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <Search className="size-4" aria-hidden="true" />
            Search Donors
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-3 md:gap-4 lg:grid-cols-4">
          {items.map((request) => (
            <article
              key={request.id}
              className="flex h-full flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 transition-colors hover:border-primary/40 md:gap-4 md:rounded-2xl md:p-5"
            >
              <div className="flex flex-col gap-2.5 md:gap-4">
                <header className="flex items-start justify-between gap-2 md:gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-sm font-bold text-foreground md:text-base">
                      {request.recipientName || "Blood request"}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-on-surface-variant md:text-xs">
                      {request.hospitalName || "Hospital not specified"}
                    </p>
                  </div>
                  {request.bloodGroup && (
                    <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold text-primary md:px-3 md:py-1 md:text-[11px]">
                      {request.bloodGroup}
                    </span>
                  )}
                </header>

                <div className="flex flex-col gap-1 text-on-surface-variant md:gap-1.5 md:text-sm">
                  <span className="inline-flex items-start gap-1 md:gap-1.5">
                    <MapPin
                      className="mt-0.5 size-3.5 shrink-0 md:size-4"
                      aria-hidden="true"
                    />
                    <span className="flex flex-col text-[11px] leading-snug md:text-xs">
                      <span className="font-medium text-foreground">
                        {request.upazila || "—"}
                      </span>
                      <span>{request.district || "—"}</span>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums md:gap-1.5 md:text-xs">
                    <CalendarClock
                      className="size-3.5 shrink-0 md:size-4"
                      aria-hidden="true"
                    />
                    {formatScheduleLabel(
                      request.donationDate,
                      request.donationTime,
                    )}
                  </span>
                </div>
              </div>

              <footer className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5 md:gap-3 md:pt-4">
                <span className="inline-flex items-center rounded-full bg-warning-container px-2 py-0.5 text-[10px] font-semibold text-on-warning-container md:px-2.5 md:text-[11px]">
                  {request.status === "pending" ? "Pending" : request.status}
                </span>
                <Link
                  href={`/donation-requests/${encodeURIComponent(request.id)}`}
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-md hover:shadow-primary/30 md:gap-1.5 md:px-4 md:py-2 md:text-xs"
                >
                  View Details
                  <ArrowRight className="size-3 md:size-3.5" aria-hidden="true" />
                </Link>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
