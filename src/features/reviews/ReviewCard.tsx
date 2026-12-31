"use client";

import { Heart, Quote, Star, Trash2 } from "lucide-react";
import { useState } from "react";

import { toggleReviewLike } from "@/lib/api/Dashboard_Api";
import type { Review, ReviewRole } from "@/lib/types/review";
import { cn } from "@/lib/utils";

import { getReviewVisitorId } from "./visitor";

// Role labels + color tokens shared by public cards, forms, filters and queue.
export const ROLE_META: Record<
  ReviewRole,
  { label: string; badgeClass: string; reviewLabel: string }
> = {
  donor: {
    label: "Donor",
    badgeClass: "bg-success-container text-on-success-container",
    reviewLabel: "Donors",
  },
  recipient: {
    label: "Recipient",
    badgeClass: "bg-info-container text-on-info-container",
    reviewLabel: "Recipients",
  },
  volunteer: {
    label: "Volunteer",
    badgeClass: "border border-outline-variant bg-surface-low text-primary",
    reviewLabel: "Volunteers",
  },
  other: {
    label: "Community",
    badgeClass: "bg-surface-container text-on-surface-variant",
    reviewLabel: "Community",
  },
};

export const REVIEW_ROLE_FILTERS: { value: "all" | ReviewRole; label: string }[] =
  [
    { value: "all", label: "All" },
    { value: "donor", label: "Donors" },
    { value: "recipient", label: "Recipients" },
    { value: "volunteer", label: "Volunteers" },
    { value: "other", label: "Community" },
  ];

// Formats review dates safely; returns empty string for missing/invalid values.
export function formatReviewDate(value: string): string {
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

// Two-letter avatar fallback derived from the reviewer name.
export function getReviewerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PA";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

// Star row used by review cards; only called when a rating exists.
export function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5 text-warning"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn(
            "size-3.5",
            value <= rating ? "fill-current" : "opacity-30",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

// Heart + count button; updates from the server response and blocks double taps.
function ReviewLikeButton({
  reviewId,
  initialLiked,
  initialCount,
}: {
  reviewId: string;
  initialLiked: boolean;
  initialCount: number;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  // Sends a toggle request and replaces local count with the persisted result.
  async function handleToggle() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const next = await toggleReviewLike(reviewId, getReviewVisitorId());
      setLiked(next.liked);
      setCount(next.likeCount);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-pressed={liked}
      aria-label={
        liked
          ? `Remove love from this review, ${count} loves`
          : `Love this review, ${count} loves`
      }
      title={failed ? "Could not update love. Please try again." : undefined}
      className={cn(
        "flex shrink-0 flex-col items-center gap-0.5 rounded-lg px-1 py-0.5 transition-colors hover:bg-danger/5 hover:text-danger disabled:cursor-not-allowed disabled:opacity-60 sm:px-1.5",
        liked ? "text-danger" : "text-on-surface-variant",
      )}
    >
      <Heart
        className={cn(
          "size-5 transition-transform sm:size-6",
          liked && "scale-110 fill-current",
        )}
        aria-hidden="true"
      />
      <span className="font-mono text-[10px] leading-none font-semibold sm:text-[11px]">
        {count}
      </span>
    </button>
  );
}

// Skeleton card matching the compact final grid card during loading.
export function ReviewCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-40 animate-pulse flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:min-h-44 sm:gap-3 sm:p-4"
    >
      <div className="flex flex-col gap-2 sm:gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="h-3 w-14 rounded bg-surface-container sm:h-3.5 sm:w-20" />
          <span className="h-4 w-14 rounded-full bg-surface-low sm:h-5 sm:w-20" />
        </div>
        <span className="h-2.5 w-full rounded bg-surface-low sm:h-3" />
        <span className="h-2.5 w-5/6 rounded bg-surface-low sm:h-3" />
        <span className="h-2.5 w-2/3 rounded bg-surface-low sm:h-3" />
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5 sm:gap-3 sm:pt-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="size-7 rounded-full bg-surface-container sm:size-8" />
          <div className="flex flex-col gap-1">
            <span className="h-2.5 w-16 rounded bg-surface-low sm:w-20" />
            <span className="h-2 w-12 rounded bg-surface-low sm:w-14" />
          </div>
        </div>
        <span className="size-5 rounded bg-surface-low sm:size-6" />
      </div>
    </div>
  );
}

// Compact public approved review card shared by home section and /reviews page.
// Delete control appears only for the signed-in author (server-set canDelete).
export function ReviewCard({
  review,
  onDelete,
}: {
  review: Review;
  onDelete?: (review: Review) => void;
}) {
  const meta = ROLE_META[review.role];
  const dateLabel = formatReviewDate(review.createdAt);

  return (
    <article className="glow-card flex h-full flex-col justify-between gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:gap-3 sm:p-4">
      <div className="flex flex-col gap-2 sm:gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          {review.rating > 0 ? (
            <StarRating rating={review.rating} />
          ) : (
            <span className="text-[10px] font-medium text-on-surface-variant">
              Approved story
            </span>
          )}
          <div className="flex flex-wrap items-center gap-1">
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2",
                meta.badgeClass,
              )}
            >
              {meta.label}
            </span>
            {review.bloodGroup && (
              <span className="rounded-full border border-outline-variant bg-surface-low px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {review.bloodGroup}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-1.5">
          <Quote
            className="mt-0.5 hidden size-4 shrink-0 text-outline-variant sm:block"
            aria-hidden="true"
          />
          <p
            className="line-clamp-3 text-xs leading-snug text-foreground sm:line-clamp-4 sm:text-[13px]"
            title={review.text}
          >
            {review.text || "No review text was provided."}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-1.5 border-t border-outline-variant pt-2.5 sm:gap-2 sm:pt-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground sm:size-8 sm:text-[10px]">
            {getReviewerInitials(review.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-[11px] font-bold text-foreground sm:text-xs">
              {review.name}
            </p>
            <p className="truncate text-[10px] text-on-surface-variant sm:text-[11px]">
              {[review.district, meta.label].filter(Boolean).join(" • ")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {dateLabel && (
            <span className="hidden font-mono text-[10px] text-on-surface-variant sm:inline">
              {dateLabel}
            </span>
          )}
          {review.canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(review)}
              aria-label="Delete your review"
              title="Delete your review"
              className="grid size-6 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-danger/10 hover:text-danger sm:size-7"
            >
              <Trash2 className="size-4 sm:size-[18px]" aria-hidden="true" />
            </button>
          )}
          <ReviewLikeButton
            key={`${review.id}:${review.liked}:${review.likeCount}`}
            reviewId={review.id}
            initialLiked={review.liked}
            initialCount={review.likeCount}
          />
        </div>
      </footer>
    </article>
  );
}
