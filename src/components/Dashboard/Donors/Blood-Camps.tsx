"use client";

import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Droplet,
  MapPin,
  Megaphone,
  MessageSquarePlus,
} from "lucide-react";

import {
  dashboardCardClass,
  EmptyState,
  ErrorState,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboard/Shared/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublishedCamps } from "@/lib/api/dashboard";

export function BloodCampsPage() {
  const query = useApiQuery("blood-camps:published", getPublishedCamps);
  const camps = query.data ?? [];

  return (
    <>
      <PageHeader
        icon={Megaphone}
        title="Upcoming Blood Donation Camps"
        description="Browse verified blood donation drives near your district with hospital venue, date, and schedule so you can attend in person."
        action={
          <Link
            href="/dashboard/donors/messages"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
          >
            <MessageSquarePlus className="size-4 text-primary" aria-hidden="true" />
            Notify Volunteer of a Camp
          </Link>
        }
      />

      <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold text-primary">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        Announced by Volunteers
      </p>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : camps.length === 0 ? (
        <EmptyState
          title="No upcoming blood camps"
          description="Verified blood donation camps announced by volunteers will appear here. Check back soon or ask a volunteer to announce a camp in your area."
          action={
            <Link
              href="/dashboard/donors/messages"
              className="pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
              Notify a Volunteer
            </Link>
          }
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {camps.map((camp) => (
            <article
              key={camp.id}
              className={`${dashboardCardClass} flex flex-col justify-between gap-4 p-5`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {[camp.district, camp.upazila].filter(Boolean).join(" · ") ||
                      "Location to be announced"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-low px-2.5 py-1 font-mono text-[11px] text-on-surface-variant">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    {formatDhakaDate(camp.date)}
                  </span>
                </div>

                <h2 className="font-heading text-lg font-bold text-foreground">
                  {camp.title || "Blood donation camp"}
                </h2>

                {camp.venue && (
                  <p className="text-sm font-medium text-on-surface-variant">
                    {camp.venue}
                  </p>
                )}
                {camp.instructions && (
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    {camp.instructions}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {[camp.startTime, camp.endTime].filter(Boolean).join(" – ") ||
                      "Time to be announced"}
                  </span>
                  {camp.targetGroups && (
                    <span className="inline-flex items-center gap-1.5">
                      <Droplet
                        className="size-3.5 text-primary"
                        fill="currentColor"
                        aria-hidden="true"
                      />
                      Priority:{" "}
                      <strong className="font-mono text-primary">
                        {camp.targetGroups}
                      </strong>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled
                  title="Interest tracking will be enabled once the backend attendance contract is ready."
                  className="inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant opacity-80"
                >
                  I&apos;m Interested · Coming Soon
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
