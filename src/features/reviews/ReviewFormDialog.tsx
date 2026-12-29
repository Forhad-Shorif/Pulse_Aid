"use client";

import { Loader2, Send, X } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api/client";
import { submitReview } from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import type { ReviewRole } from "@/lib/types/review";
import { toFieldErrors } from "@/lib/validation/form";
import {
  communityReviewSchema,
  type CommunityReviewForm,
} from "@/lib/validation/public/community-review";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15";

// What: public review form modal shared by home and /reviews page.
// Why: submissions must be validated the same way and clearly wait for moderation.
// How: keeps local form state, posts to `/reviews`, then resets and notifies parent.
export function ReviewFormDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: () => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<ReviewRole>("donor");
  const [district, setDistrict] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [text, setText] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof CommunityReviewForm, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clears form state after a successful submission.
  function resetForm() {
    setName("");
    setRole("donor");
    setDistrict("");
    setBloodGroup("O+");
    setText("");
    setFieldErrors({});
    setSubmitError(null);
  }

  // Prevents closing the modal while a submission is still in flight.
  function handleModalChange(nextOpen: boolean) {
    if (isSubmitting) return;
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setFieldErrors({});
      setSubmitError(null);
    }
  }

  // Validates locally, posts to backend, then clears and reports success.
  async function handleSubmitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const parsed = communityReviewSchema.safeParse({ name, district, text });
    if (!parsed.success) {
      setFieldErrors(
        toFieldErrors<Record<keyof CommunityReviewForm, string>>(
          parsed.error,
        ),
      );
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    try {
      await submitReview({
        name: parsed.data.name,
        role,
        district: parsed.data.district,
        bloodGroup,
        review: parsed.data.text,
      });
      resetForm();
      onOpenChange(false);
      onSubmitted();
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
    <Dialog open={open} onOpenChange={handleModalChange}>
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
                Reviews appear publicly only after volunteer moderation.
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
                  placeholder="e.g., Forhad Shrif"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? "review-name-error" : undefined
                  }
                  className={inputClass}
                />
                {fieldErrors.name && (
                  <span id="review-name-error" className="text-xs text-danger">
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
                  onChange={(event) => setRole(event.target.value as ReviewRole)}
                  className={inputClass}
                >
                  <option value="donor">Donor</option>
                  <option value="recipient">Recipient / Patient Family</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="other">Community</option>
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
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Submit Review
                </>
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
