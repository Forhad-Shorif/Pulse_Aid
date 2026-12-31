"use client";

import Link from "next/link";
import { Bell, CalendarDays, Megaphone } from "lucide-react";

import {
  dashboardCardClass,
  EmptyState,
  ErrorState,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublishedAnnouncements } from "@/lib/api/Dashboard_Api";
import { announcementCategoryLabel } from "@/lib/constants/announcements";

// What: donor read-only feed of published notices.
// Why: donors receive important notices without management controls.
// How: exported for the donor role route; link stays inside `/dashboard/donors`.
export function DonorsImportantAnnouncements() {
  const query = useApiQuery("published-announcements", getPublishedAnnouncements);
  const items = query.data ?? [];

  return (
    <>
      <PageHeader
        icon={Bell}
        title="Important Announcements"
        description="Urgent blood shortage alerts, safety policies, and hospital schedule updates posted by PulseAid Volunteers."
        action={
          <Link
            href="/dashboard/donors/blood-camps"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:px-4 sm:py-2 sm:text-xs"
          >
            <Megaphone className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
            View Blood Camps
          </Link>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-[10px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-[11px]">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        From Volunteer Coordinators
      </p>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No published notices yet"
          description="Verified announcements from volunteer coordinators will appear here when they are published."
        />
      ) : (
        <section className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex flex-col gap-2 p-3 sm:gap-2.5 sm:p-4 lg:p-5`}
            >
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <StatusBadge status={item.priority} className="px-2 py-0.5 text-[10px]" />
                <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 text-[10px] font-semibold text-foreground sm:px-2.5 sm:py-1 sm:text-[11px]">
                  {announcementCategoryLabel(item.category)}
                </span>
              </div>
              <h2 className="font-heading text-sm font-bold text-foreground sm:text-base lg:text-lg">
                {item.title || "Untitled notice"}
              </h2>
              {item.details && (
                <p className="text-xs leading-relaxed text-on-surface-variant lg:text-sm">
                  {item.details}
                </p>
              )}
              <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant pt-2 text-[10px] text-on-surface-variant sm:pt-2.5 sm:text-[11px]">
                <span className="inline-flex items-center gap-1 font-mono">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDhakaDate(item.publishedAt)}
                </span>
                <span>
                  {item.authorName
                    ? `${item.authorName} (Volunteer)`
                    : "Volunteer Team"}
                </span>
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}

