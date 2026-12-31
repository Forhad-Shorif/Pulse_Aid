"use client";

import {
  ArrowLeft,
  CheckCircle2,
  MessageSquarePlus,
  Quote,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog, Pagination } from "@/components/Dashboards/DashboardUi";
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

const PAGE_SIZE = 20;

// What: public all-reviews page showing the latest 20 approved reviews per page.
// Why: keeps the home page compact while giving visitors a browsable review wall.
// How: queries paginated approved reviews with role filter and shared modal/cards.
export function ReviewsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | ReviewRole>("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  const query = useApiQuery(`reviews:public:${filter}:${page}`, (signal) =>
    getApprovedReviews(signal, {
      page,
      limit: PAGE_SIZE,
      role: filter,
      visitorId: getReviewVisitorId(),
    }),
  );
  const reviews = query.data?.items ?? [];
  const total = query.data?.meta.total ?? 0;
  const averageRating = query.data?.meta.averageRating ?? null;
  const totalPages =
    query.data?.meta.totalPages ?? Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Returns to the previous page via browser history; falls back to home when
  // the reviews page was opened directly with no in-app history.
  function handleBack() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  // Changing the role filter always starts again from the newest page.
  function handleFilterChange(nextFilter: "all" | ReviewRole) {
    setFilter(nextFilter);
    setPage(1);
  }

  return (
    <section className="border-b border-outline-variant bg-surface-low dark:bg-surface-low/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 md:py-10">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:gap-1.5 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 sm:size-4" aria-hidden="true" />
          Back
        </button>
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

            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Community Reviews
            </h1>
            <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
              Browse approved stories from voluntary blood donors, patient
              families, and district volunteers across Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter reviews by role"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-outline-variant bg-surface-lowest p-1"
            >
              {REVIEW_ROLE_FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(option.value)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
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

            <button
              type="button"
              onClick={() => {
                setSuccessMessage(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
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
            className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <ReviewCardSkeleton key={index} />
            ))}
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
              <h2 className="font-heading text-lg font-bold text-foreground">
                Could not load community reviews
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
        ) : reviews.length === 0 && filter === "all" && page === 1 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
              <Quote className="size-5" aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <h2 className="font-heading text-lg font-bold text-foreground">
                No approved community reviews yet
              </h2>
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
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-10 text-center text-sm text-on-surface-variant">
            <span>
              {page > 1 && total > 0
                ? "This page no longer has any approved reviews."
                : `No approved ${
                    ROLE_META[filter === "all" ? "other" : filter].reviewLabel
                  } reviews yet.`}
            </span>
            {page > 1 && total > 0 && (
              <button
                type="button"
                onClick={() => setPage(1)}
                className="inline-flex items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container"
              >
                Back to Page 1
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onDelete={setReviewToDelete}
                />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={total}
              onPageChange={setPage}
            />
          </>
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
          if (page > 1 && reviews.length === 1) setPage(page - 1);
          else query.refetch();
        }}
      />
    </section>
  );
}
