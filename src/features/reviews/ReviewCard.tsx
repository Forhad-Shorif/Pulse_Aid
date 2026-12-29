import { Quote, Star } from "lucide-react";

import type { Review, ReviewRole } from "@/lib/types/review";
import { cn } from "@/lib/utils";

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
            "size-4",
            value <= rating ? "fill-current" : "opacity-30",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

// Skeleton card matching the final grid card proportions during loading.
export function ReviewCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-64 animate-pulse flex-col justify-between gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-6"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="h-4 w-24 rounded bg-surface-container" />
          <span className="h-6 w-24 rounded-full bg-surface-low" />
        </div>
        <span className="h-3 w-full rounded bg-surface-low" />
        <span className="h-3 w-5/6 rounded bg-surface-low" />
        <span className="h-3 w-2/3 rounded bg-surface-low" />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
        <div className="flex items-center gap-3">
          <span className="size-10 rounded-full bg-surface-container" />
          <div className="flex flex-col gap-1.5">
            <span className="h-3 w-24 rounded bg-surface-low" />
            <span className="h-2.5 w-16 rounded bg-surface-low" />
          </div>
        </div>
        <span className="h-2.5 w-16 rounded bg-surface-low" />
      </div>
    </div>
  );
}

// Public approved review card shared by the home section and /reviews page.
export function ReviewCard({ review }: { review: Review }) {
  const meta = ROLE_META[review.role];
  const dateLabel = formatReviewDate(review.createdAt);

  return (
    <article className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {review.rating > 0 ? (
            <StarRating rating={review.rating} />
          ) : (
            <span className="text-[11px] font-medium text-on-surface-variant">
              Approved story
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                meta.badgeClass,
              )}
            >
              {meta.label}
            </span>
            {review.bloodGroup && (
              <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                {review.bloodGroup}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Quote
            className="size-6 text-outline-variant"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-foreground">
            {review.text || "No review text was provided."}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {getReviewerInitials(review.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-bold text-foreground">
              {review.name}
            </p>
            <p className="truncate text-xs text-on-surface-variant">
              {[review.district, meta.label].filter(Boolean).join(" • ")}
            </p>
          </div>
        </div>
        {dateLabel && (
          <span className="shrink-0 font-mono text-[11px] text-on-surface-variant">
            {dateLabel}
          </span>
        )}
      </footer>
    </article>
  );
}
