"use client";

import Link from "next/link";
import {
  CalendarDays,
  Check,
  Clock,
  Droplet,
  Heart,
  Loader2,
  MapPin,
  Megaphone,
  MessageSquarePlus,
} from "lucide-react";
import { useState } from "react";

import {
  dashboardCardClass,
  EmptyState,
  ErrorState,
  formatDhakaDate,
  getErrorMessage,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  getPublishedCamps,
  setCampInterest,
} from "@/lib/api/Dashboard_Api";
import type { BloodCamp } from "@/lib/types/blood-camp";

export function BloodCampsPage() {
  const query = useApiQuery("blood-camps:published", getPublishedCamps);
  const camps = query.data ?? [];
  const [busyCampId, setBusyCampId] = useState<string | null>(null);
  const [interestError, setInterestError] = useState<string | null>(null);

  // Persists the donor's interest toggle and refreshes the live count/fill state.
  async function handleToggleInterest(camp: BloodCamp) {
    if (busyCampId) return;
    setBusyCampId(camp.id);
    setInterestError(null);
    try {
      await setCampInterest(camp.id, !camp.interested);
      query.refetch();
    } catch (caught) {
      setInterestError(
        getErrorMessage(caught, "Could not update your camp interest."),
      );
    } finally {
      setBusyCampId(null);
    }
  }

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

      {interestError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {interestError}
        </p>
      )}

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
                  onClick={() => handleToggleInterest(camp)}
                  disabled={busyCampId === camp.id}
                  aria-pressed={camp.interested}
                  title={
                    camp.interested
                      ? "Click to withdraw your interest"
                      : "Let volunteers know you plan to attend"
                  }
                  className={
                    camp.interested
                      ? "inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-primary bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
                      : "pulse-btn inline-flex h-9 w-full items-center justify-center gap-2 px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-65"
                  }
                >
                  {busyCampId === camp.id ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : camp.interested ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Heart className="size-3.5" aria-hidden="true" />
                  )}
                  {camp.interested ? "Interested" : "I'm Interested"}
                  {camp.interestedCount > 0 && (
                    <span
                      className={
                        camp.interested
                          ? "rounded-full bg-primary px-1.5 py-0.5 font-mono text-[10px] text-primary-foreground"
                          : "rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[10px]"
                      }
                    >
                      {camp.interestedCount}
                    </span>
                  )}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
