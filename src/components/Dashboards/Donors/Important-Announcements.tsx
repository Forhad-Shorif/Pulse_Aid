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
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
          >
            <Megaphone className="size-4 text-primary" aria-hidden="true" />
            View Blood Camps
          </Link>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold text-primary">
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
        <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${dashboardCardClass} flex flex-col gap-2.5 p-5`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.priority} />
                <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-foreground">
                  {announcementCategoryLabel(item.category)}
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                {item.title || "Untitled notice"}
              </h2>
              {item.details && (
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {item.details}
                </p>
              )}
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant pt-3 text-xs text-on-surface-variant">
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

