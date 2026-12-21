"use client";

import {
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Quote,
  RefreshCw,
  Send,
  Star,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  getApprovedReviews,
  submitReview,
} from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import type { Review, ReviewRole } from "@/lib/types/review";
import { cn } from "@/lib/utils";

const ROLE_META: Record<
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
    badgeClass:
      "border border-outline-variant bg-surface-low text-primary",
    reviewLabel: "Volunteers",
  },
  other: {
    label: "Community",
    badgeClass: "bg-surface-container text-on-surface-variant",
    reviewLabel: "Community",
  },
};

const FILTERS: { value: "all" | ReviewRole; label: string }[] = [
  { value: "all", label: "All" },
  { value: "donor", label: "Donors" },
  { value: "recipient", label: "Recipients" },
  { value: "volunteer", label: "Volunteers" },
];

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15";

type ReviewFormErrors = Partial<
  Record<"name" | "district" | "text", string>
>;

// Formats review dates safely; returns empty string for missing/invalid values.
function formatReviewDate(value: string): string {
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
function getReviewerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PA";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

// Star row used by review cards; only called when a rating exists.
function StarRating({ rating }: { rating: number }) {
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

function ReviewCardSkeleton() {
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

function ReviewCard({ review }: { review: Review }) {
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

// What: community reviews section from the latest Figma home page.
// Why: shows only backend-approved reviews, with an honest moderation-aware form.
// How: fetches `/reviews`, filters by role locally, and opens a shadcn Dialog
// that posts to `/reviews` without inserting unapproved data into the list.
export function CommunityReviews() {
  const query = useApiQuery("home:approved-reviews", getApprovedReviews);
  const reviews = useMemo(() => query.data ?? [], [query.data]);

  const [filter, setFilter] = useState<"all" | ReviewRole>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Review form state lives locally only while the modal is open.
  const [name, setName] = useState("");
  const [role, setRole] = useState<ReviewRole>("donor");
  const [district, setDistrict] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [text, setText] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ReviewFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredReviews = useMemo(
    () =>
      filter === "all"
        ? reviews
        : reviews.filter((review) => review.role === filter),
    [filter, reviews],
  );

  const ratedReviews = useMemo(
    () => reviews.filter((review) => review.rating > 0),
    [reviews],
  );

  const averageRating = useMemo(() => {
    if (ratedReviews.length === 0) return null;
    const total = ratedReviews.reduce((sum, review) => sum + review.rating, 0);
    return total / ratedReviews.length;
  }, [ratedReviews]);

  function resetForm() {
    setName("");
    setRole("donor");
    setDistrict("");
    setBloodGroup("O+");
    setText("");
    setFieldErrors({});
    setSubmitError(null);
  }

  function handleModalChange(nextOpen: boolean) {
    if (isSubmitting) return;
    setModalOpen(nextOpen);
    if (!nextOpen) {
      setFieldErrors({});
      setSubmitError(null);
    }
  }

  function validateForm(): boolean {
    const errors: ReviewFormErrors = {};
    if (name.trim().length < 2) {
      errors.name = "Please enter your name.";
    }
    if (district.trim().length < 2) {
      errors.district = "Please enter your district.";
    }
    if (text.trim().length < 10) {
      errors.text = "Please share at least 10 characters about your experience.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setSuccessMessage(null);
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await submitReview({
        name: name.trim(),
        role,
        district: district.trim(),
        bloodGroup,
        review: text.trim(),
      });
      resetForm();
      setModalOpen(false);
      setSuccessMessage(
        "Review submitted for moderation. It will appear here once approved.",
      );
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : "Could not submit your review. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="reviews"
      className="border-b border-outline-variant bg-surface-low"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:py-16">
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
              ) : averageRating !== null && reviews.length > 0 ? (
                <>
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    {averageRating.toFixed(1)} / 5.0
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    • {reviews.length} Approved Community{" "}
                    {reviews.length === 1 ? "Review" : "Reviews"}
                  </span>
                </>
              ) : (
                <span className="text-[11px] font-semibold text-on-surface-variant">
                  Approved Community Reviews
                </span>
              )}
            </span>

            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-[32px] sm:leading-10">
              Stories from donors &amp; families we served
            </h2>
            <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
              Real experiences from voluntary blood donors, patient families, and
              district volunteers coordinating life-saving requests across
              Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter reviews by role"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-outline-variant bg-surface-lowest p-1"
            >
              {FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option.value)}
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
            className="grid grid-cols-1 gap-5 md:grid-cols-3"
          >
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
        ) : reviews.length === 0 ? (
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
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-10 text-center text-sm text-on-surface-variant">
            No approved {ROLE_META[filter === "all" ? "other" : filter].reviewLabel.toLowerCase()} reviews yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {filteredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>

      {/* Write a Review modal (submissions go through backend moderation) */}
      <Dialog open={modalOpen} onOpenChange={handleModalChange}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
        >
          <form onSubmit={handleSubmitReview} noValidate>
            <div className="flex items-start justify-between gap-3 border-b border-outline-variant p-5 sm:p-6">
              <DialogHeader className="gap-1">
                <DialogTitle className="font-heading text-lg font-bold text-foreground">
                  Share your PulseAid experience
                </DialogTitle>
                <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
                  Your story helps more donors and families trust the network.
                  Reviews appear publicly only after moderation approval.
                </DialogDescription>
              </DialogHeader>
              <button
                type="button"
                onClick={() => handleModalChange(false)}
                disabled={isSubmitting}
                aria-label="Close review modal"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Your Name
                  </span>
                  <input
                    type="text"
                    name="reviewerName"
                    autoComplete="name"
                    placeholder="e.g., Farhana Yasmin"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "review-name-error" : undefined
                    }
                    className={inputClass}
                  />
                  {fieldErrors.name && (
                    <span
                      id="review-name-error"
                      className="text-xs text-danger"
                    >
                      {fieldErrors.name}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Role
                  </span>
                  <select
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as ReviewRole)
                    }
                    className={inputClass}
                  >
                    <option value="donor">Donor</option>
                    <option value="recipient">Recipient / Patient Family</option>
                    <option value="volunteer">Volunteer</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    District
                  </span>
                  <input
                    type="text"
                    name="district"
                    placeholder="e.g., Dhaka"
                    value={district}
                    onChange={(event) => setDistrict(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.district)}
                    aria-describedby={
                      fieldErrors.district ? "review-district-error" : undefined
                    }
                    className={inputClass}
                  />
                  {fieldErrors.district && (
                    <span
                      id="review-district-error"
                      className="text-xs text-danger"
                    >
                      {fieldErrors.district}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Blood Group
                  </span>
                  <select
                    value={bloodGroup}
                    onChange={(event) => setBloodGroup(event.target.value)}
                    className={`${inputClass} font-mono`}
                  >
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Your Review
                </span>
                <textarea
                  rows={4}
                  name="review"
                  placeholder="Share how PulseAid helped you or your family..."
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.text)}
                  aria-describedby={
                    fieldErrors.text ? "review-text-error" : undefined
                  }
                  className={`${inputClass} resize-y`}
                />
                {fieldErrors.text && (
                  <span id="review-text-error" className="text-xs text-danger">
                    {fieldErrors.text}
                  </span>
                )}
              </label>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger"
                >
                  {submitError}
                </p>
              )}
            </div>

            <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-5 py-4 sm:px-6">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleModalChange(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="pulse-btn inline-flex h-10 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    Publish Review
                  </>
                )}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
