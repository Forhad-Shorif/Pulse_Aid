"use client";

import { CheckCircle2, Quote, Star, Trash2, XCircle } from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  EmptyState,
  ErrorState,
  FilterTabs,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
  Pagination,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
import {
  getReviewerInitials,
  ROLE_META,
  StarRating,
} from "@/features/reviews/ReviewCard";
import { useApiQuery } from "@/hooks/useApiQuery";
import {
  deleteCommunityReview,
  getReviewModerationQueue,
  moderateCommunityReview,
} from "@/lib/api/Dashboard_Api";
import type { ReviewStatus } from "@/lib/types/review";

type StatusFilter = "all" | ReviewStatus;

const PAGE_SIZE = 20;

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const EMPTY_COPY: Record<StatusFilter, { title: string; description: string }> = {
  all: {
    title: "No community reviews yet",
    description:
      "Reviews submitted from the public site will appear here for volunteer moderation.",
  },
  pending: {
    title: "No pending reviews",
    description:
      "New community review submissions waiting for approval will appear here.",
  },
  approved: {
    title: "No approved reviews",
    description: "Approved reviews will appear on the home page and public reviews page.",
  },
  rejected: {
    title: "No rejected reviews",
    description: "Rejected community review submissions will stay listed here.",
  },
};

// What: volunteer dashboard moderation queue for all community reviews.
// Why: volunteers approve stories that then show publicly on home and /reviews.
// How: lists paginated reviews with status tabs and confirm-guarded decisions.
export function ReviewModerationPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingDecision, setPendingDecision] = useState<{
    id: string;
    name: string;
    status: "approved" | "rejected";
  } | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const query = useApiQuery(
    `reviews:moderation:${statusFilter}:${page}`,
    (signal) =>
      getReviewModerationQueue(signal, {
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      }),
  );
  const reviews = query.data?.items ?? [];
  const total = query.data?.meta.total ?? 0;
  const totalPages =
    query.data?.meta.totalPages ?? Math.max(1, Math.ceil(total / PAGE_SIZE));
  const emptyCopy = EMPTY_COPY[statusFilter];

  // Changing the status tab always returns to the newest queue page.
  function handleStatusChange(nextStatus: StatusFilter) {
    setStatusFilter(nextStatus);
    setPage(1);
    setNotice(null);
  }

  return (
    <>
      <PageHeader
        icon={Star}
        title="Community Reviews"
        description="Review all submitted stories from the community. Approved reviews appear on the home page (latest 4) and the public /reviews page (latest 20 per page)."
      />

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-3 py-2 text-[11px] font-medium text-on-success-container sm:px-4 sm:py-2.5 sm:text-xs"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      <FilterTabs
        ariaLabel="Filter reviews by moderation status"
        options={STATUS_FILTERS}
        value={statusFilter}
        onChange={handleStatusChange}
      />

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : reviews.length === 0 ? (
        <EmptyState
          title={emptyCopy.title}
          description={emptyCopy.description}
        />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
            {reviews.map((review) => {
              const meta = ROLE_META[review.role];
              return (
                <article
                  key={review.id}
                  className={`${dashboardCardClass} flex h-full flex-col gap-2.5 p-3 sm:gap-3 sm:p-4 lg:p-5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-1.5 sm:gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <StatusBadge
                        status={review.status}
                        className="px-2 py-0.5 text-[10px]"
                      />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold sm:text-[11px] ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      {review.bloodGroup && (
                        <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold text-primary sm:text-[11px]">
                          {review.bloodGroup}
                        </span>
                      )}
                      {review.rating > 0 && (
                        <StarRating rating={review.rating} />
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-on-surface-variant sm:text-[11px]">
                      {formatDhakaDate(review.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-1 gap-2 rounded-lg bg-surface-low px-2.5 py-2 sm:gap-2.5 sm:px-3.5 sm:py-3">
                    <Quote
                      className="mt-0.5 size-4 shrink-0 text-outline-variant"
                      aria-hidden="true"
                    />
                    <p className="min-w-0 text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground lg:text-sm">
                      {review.text || "No review text was provided."}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5 border-t border-outline-variant pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground sm:size-9">
                        {getReviewerInitials(review.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-heading text-[13px] font-bold text-foreground sm:text-sm">
                          {review.name}
                        </p>
                        <p className="truncate text-[11px] text-on-surface-variant sm:text-xs">
                          {[review.district, meta.label]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 sm:justify-end sm:gap-2">
                      {review.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice(null);
                            setPendingDecision({
                              id: review.id,
                              name: review.name,
                              status: "approved",
                            });
                          }}
                          className="pulse-btn inline-flex h-9 flex-1 items-center justify-center gap-1.5 px-2.5 text-[11px] font-semibold sm:flex-none sm:px-3 sm:text-xs"
                        >
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Approve
                        </button>
                      )}
                      {review.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice(null);
                            setPendingDecision({
                              id: review.id,
                              name: review.name,
                              status: "rejected",
                            });
                          }}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-[11px] font-semibold text-danger hover:bg-danger/10 sm:flex-none sm:px-3 sm:text-xs"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" />
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setReviewToDelete({
                            id: review.id,
                            name: review.name,
                          });
                        }}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 px-2.5 text-[11px] font-semibold text-danger hover:bg-danger/10 sm:flex-none sm:px-3 sm:text-xs"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={total}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDecision)}
        onOpenChange={(open) => {
          if (!open) setPendingDecision(null);
        }}
        title={
          pendingDecision?.status === "approved"
            ? "Approve this review?"
            : "Reject this review?"
        }
        description={
          pendingDecision?.status === "approved"
            ? `${pendingDecision.name}'s review will appear publicly on the home page (latest 4) and /reviews page (latest 20 per page).`
            : pendingDecision
              ? `${pendingDecision.name}'s review will be rejected and removed from public pages.`
              : ""
        }
        confirmLabel={
          pendingDecision?.status === "approved"
            ? "Approve Review"
            : "Reject Review"
        }
        tone={pendingDecision?.status === "approved" ? "primary" : "danger"}
        onConfirm={async () => {
          if (!pendingDecision) return;
          await moderateCommunityReview(
            pendingDecision.id,
            pendingDecision.status,
          );
          setNotice(
            pendingDecision.status === "approved"
              ? "Review approved. It is now eligible for public pages."
              : "Review rejected. It has been removed from public pages.",
          );
          query.refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) setReviewToDelete(null);
        }}
        title="Delete this review?"
        description={
          reviewToDelete
            ? `${reviewToDelete.name}'s review will be permanently removed from the moderation queue and public pages.`
            : ""
        }
        confirmLabel="Delete Review"
        onConfirm={async () => {
          if (!reviewToDelete) return;
          await deleteCommunityReview(reviewToDelete.id);
          setNotice("Review deleted permanently.");
          if (page > 1 && reviews.length === 1) setPage(page - 1);
          else query.refetch();
        }}
      />
    </>
  );
}
