"use client";

import Link from "next/link";
import {
  CheckCircle2,
  MessageSquarePlus,
  Quote,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/Dashboards/DashboardUi";
import {
  REVIEW_ROLE_FILTERS,
  ROLE_META,
  ReviewCard,
  ReviewCardSkeleton,
} from "@/features/reviews/ReviewCard";
import { ReviewFormDialog } from "@/features/reviews/ReviewFormDialog";
import { getReviewVisitorId } from "@/features/reviews/visitor";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  deleteCommunityReview,
  getApprovedReviews,
} from "@/lib/api/Dashboard_Api";
import type { Review, ReviewRole } from "@/lib/types/review";
import { cn } from "@/lib/utils";

// What: community reviews section from the latest Figma home page.
// Why: shows only the latest 4 approved reviews, with an honest moderated form.
// How: queries `/reviews?limit=4&role=...` and opens the shared review dialog.
export function CommunityReviews() {
  const [filter, setFilter] = useState<"all" | ReviewRole>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  const query = useApiQuery(`home:approved-reviews:${filter}`, (signal) =>
    getApprovedReviews(signal, {
      page: 1,
      limit: 4,
      role: filter,
      visitorId: getReviewVisitorId(),
    }),
  );
  const reviews = query.data?.items ?? [];
  const total = query.data?.meta.total ?? 0;
  const averageRating = query.data?.meta.averageRating ?? null;

  return (
    <section
      id="reviews"
      className="border-b border-outline-variant bg-surface-low dark:bg-surface-low/60"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 md:py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="inline-flex w-fit flex-wrap items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1">
              <Star
                className="size-4 fill-warning text-warning"
                aria-hidden="true"
              />
              {query.isLoading ? (
                <span className="text-[11px] font-semibold text-on-surface-variant">
                  Loading community reviews...
                </span>
              ) : total > 0 ? (
                <>
                  {averageRating !== null && (
                    <>
                      <span className="font-mono text-[11px] font-semibold text-foreground">
                        {averageRating.toFixed(1)} / 5.0
                      </span>
                      <span className="text-[11px] text-on-surface-variant">
                        •
                      </span>
                    </>
                  )}
                  <span className="text-[11px] text-on-surface-variant">
                    {total} Approved Community{" "}
                    {total === 1 ? "Review" : "Reviews"}
                  </span>
                </>
              ) : (
                <span className="text-[11px] font-semibold text-on-surface-variant">
                  Approved Community Reviews
                </span>
              )}
            </span>

            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-[32px] md:leading-10">
              Stories from donors &amp; families we served
            </h2>
            <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
              Real experiences from voluntary blood donors, patient families, and
              district volunteers coordinating life-saving requests across
              Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div
              role="group"
              aria-label="Filter reviews by role"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-outline-variant bg-surface-lowest p-1 md:rounded-full"
            >
              {REVIEW_ROLE_FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option.value)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors md:px-3.5 md:py-1.5 md:text-xs",
                      active
                        ? "border border-outline-variant bg-surface-lowest font-semibold text-primary shadow-sm"
                        : "text-on-surface-variant hover:text-foreground",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/reviews"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container md:gap-2 md:px-4 md:py-2.5 md:text-sm"
            >
              View All Reviews
            </Link>

            <button
              type="button"
              onClick={() => {
                setSuccessMessage(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 md:gap-2 md:px-4 md:py-2.5 md:text-sm"
            >
              <MessageSquarePlus className="size-3.5 md:size-4" aria-hidden="true" />
              Write a Review
            </button>
          </div>
        </div>

        {successMessage && (
          <p
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-success/25 bg-success-container px-4 py-3 text-xs font-medium text-on-success-container"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              {successMessage}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              aria-label="Dismiss review confirmation"
              className="grid size-7 shrink-0 place-items-center rounded-md transition-colors hover:bg-success/15"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </p>
        )}

        {query.isLoading ? (
          <div
            aria-label="Loading community reviews"
            aria-busy="true"
            className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
          >
            <ReviewCardSkeleton />
            <ReviewCardSkeleton />
            <ReviewCardSkeleton />
            <ReviewCardSkeleton />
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
                Could not load community reviews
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
        ) : reviews.length === 0 && filter === "all" ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
              <Quote className="size-5" aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <h3 className="font-heading text-lg font-bold text-foreground">
                No approved community reviews yet
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                Stories from donors, recipients, and volunteers will appear here
                after the moderation team approves them. You can be the first to
                share your experience.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSuccessMessage(null);
                setModalOpen(true);
              }}
              className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
              Write a Review
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-10 text-center text-sm text-on-surface-variant">
            No approved{" "}
            {ROLE_META[filter === "all" ? "other" : filter].reviewLabel.toLowerCase()}{" "}
            reviews yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onDelete={setReviewToDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Shared Write a Review modal; submissions wait for volunteer moderation. */}
      <ReviewFormDialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmitted={() =>
          setSuccessMessage(
            "Review submitted for moderation. It will appear here once approved.",
          )
        }
      />

      {/* Authors confirm before permanently removing their own public review. */}
      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) setReviewToDelete(null);
        }}
        title="Delete your review?"
        description={
          reviewToDelete
            ? `Your review as ${reviewToDelete.name} will be permanently removed from public pages.`
            : ""
        }
        confirmLabel="Delete Review"
        onConfirm={async () => {
          if (!reviewToDelete) return;
          await deleteCommunityReview(reviewToDelete.id);
          setSuccessMessage("Your review has been deleted.");
          query.refetch();
        }}
      />
    </section>
  );
}
