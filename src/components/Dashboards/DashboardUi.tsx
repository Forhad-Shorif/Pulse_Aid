"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  RefreshCw,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

// Returns a safe user-facing message from an API or unexpected error.
export function getErrorMessage(caught: unknown, fallback: string): string {
  return caught instanceof ApiError ? caught.message : fallback;
}

export const dashboardInputClass =
  "h-9 w-full rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs text-foreground outline-none transition placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15 aria-invalid:border-danger sm:h-10 sm:px-3 sm:text-sm";

export const dashboardSelectClass = `${dashboardInputClass} pr-8`;

export const dashboardTextareaClass =
  "min-h-20 w-full resize-y rounded-lg border border-outline-variant bg-surface-lowest px-2.5 py-2 text-xs text-foreground outline-none transition placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15 aria-invalid:border-danger sm:min-h-24 sm:px-3 sm:py-2.5 sm:text-sm";

export const dashboardCardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low";

// Shared page heading used by every dashboard screen (icon chip + title + CTA slot).
export function PageHeader({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col justify-between gap-2 border-b border-outline-variant pb-3 sm:gap-3 sm:pb-4 md:flex-row md:items-end md:pb-6">
      <div className="flex items-start gap-2.5 sm:gap-3.5">
        {Icon && (
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-surface-container text-primary sm:size-11 sm:rounded-xl">
            <Icon className="size-4 sm:size-5" aria-hidden={true} />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl md:text-[28px] md:leading-9">
            {title}
          </h1>
          <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-on-surface-variant sm:mt-1 sm:text-sm">
            {description}
          </p>
        </div>
      </div>
      {action && (
        <div className="flex shrink-0 flex-wrap gap-1.5 sm:gap-2">{action}</div>
      )}
    </header>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-warning-container text-on-warning-container",
  in_progress: "bg-info-container text-on-info-container",
  done: "bg-success-container text-on-success-container",
  completed: "bg-success-container text-on-success-container",
  canceled: "bg-surface-container text-on-surface-variant",
  cancelled: "bg-surface-container text-on-surface-variant",
  archived: "bg-surface-container text-on-surface-variant",
  active: "bg-success-container text-on-success-container",
  blocked: "bg-danger/10 text-danger",
  upcoming: "bg-info-container text-on-info-container",
  published: "bg-success-container text-on-success-container",
  draft: "bg-surface-container text-on-surface-variant",
  submitted: "bg-warning-container text-on-warning-container",
  approved: "bg-success-container text-on-success-container",
  rejected: "bg-danger/10 text-danger",
  under_review: "bg-info-container text-on-info-container",
  verified: "bg-info-container text-on-info-container",
  resolved: "bg-success-container text-on-success-container",
  dismissed: "bg-surface-container text-on-surface-variant",
  escalated: "bg-danger/10 text-danger",
  reviewed: "bg-success-container text-on-success-container",
  closed: "bg-surface-container text-on-surface-variant",
  open: "bg-info-container text-on-info-container",
  high: "bg-danger/10 text-danger",
  urgent: "bg-danger/10 text-danger",
  normal: "bg-surface-container text-on-surface-variant",
};

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  under_review: "Under Review",
  done: "Done",
  completed: "Completed",
  canceled: "Canceled",
  cancelled: "Canceled",
  archived: "Archived",
  active: "Active",
  blocked: "Blocked",
  upcoming: "Upcoming",
  published: "Published",
  draft: "Draft",
  submitted: "Submitted",
  approved: "Approved",
  rejected: "Rejected",
  verified: "Verified",
  resolved: "Resolved",
  dismissed: "Dismissed",
  escalated: "Escalated",
  reviewed: "Reviewed",
  closed: "Closed",
  open: "Open",
  high: "High Priority",
  urgent: "Urgent",
  normal: "Normal",
};

// What: readable status pill shared across requests, users, camps and reports.
// Why: keeps status colors consistent and never relies on color alone.
// How: lookup normalized status into token-based container colors with text label.
export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.trim().toLowerCase().replace(/[\s-]+/g, "_");
  const label =
    STATUS_LABELS[key] || status.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        STATUS_STYLES[key] ?? "bg-surface-container text-on-surface-variant",
        className,
      )}
    >
      {label}
    </span>
  );
}

// Accessible pill tabs for status/scope filters. Counts only render when the
// API provides real totals — never fabricated numbers.
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { label: string; value: T; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary/40 hover:text-foreground",
            )}
          >
            {option.label}
            {typeof option.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                  active
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-surface-container text-on-surface-variant",
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Loading shell for list/table screens. Matches the final card height closely
// to avoid layout jumps when the API responds.
export function LoadingPanel({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(dashboardCardClass, "flex flex-col gap-2.5 p-3.5 sm:gap-3 sm:p-5")}
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="h-10 animate-pulse rounded-lg bg-surface-low sm:h-12"
        />
      ))}
      <span className="sr-only">Loading data...</span>
    </div>
  );
}

// Honest error state with retry; preserves the page context instead of blanking.
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2.5 rounded-xl border border-danger/25 bg-danger/5 px-4 py-7 text-center sm:gap-3 sm:px-5 sm:py-10"
    >
      <span className="grid size-10 place-items-center rounded-full bg-danger/10 text-danger sm:size-11">
        <AlertCircle className="size-4.5 sm:size-5" aria-hidden="true" />
      </span>
      <div className="max-w-md">
        <p className="font-heading text-sm font-bold text-foreground sm:text-base">
          Could not load this section
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant sm:mt-1 sm:text-sm">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface-low"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

// Calm empty state for successful but empty API results.
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-outline-variant bg-surface-lowest px-4 py-7 text-center sm:gap-3 sm:px-5 sm:py-10">
      <span className="grid size-10 place-items-center rounded-full bg-surface-container text-primary sm:size-11">
        <Inbox className="size-4.5 sm:size-5" aria-hidden="true" />
      </span>
      <div className="max-w-md">
        <p className="font-heading text-sm font-bold text-foreground sm:text-base">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant sm:mt-1 sm:text-sm">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-[11px] text-on-surface-variant sm:text-xs">
        Page {page} of {totalPages}
        {typeof totalItems === "number" ? ` · ${totalItems} total` : ""}
      </p>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:px-3 sm:text-xs"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:px-3 sm:text-xs"
        >
          Next
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// Shared centered confirmation modal for delete/cancel/block/role actions.
// Runs the mutation itself so pending lock and error text stay consistent.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => Promise<void>;
}) {
  // Mount the content only while open so pending/error state resets cleanly
  // for every new confirmation without syncing props into state in an effect.
  if (!open) return null;

  return (
    <ConfirmDialogContent
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      tone={tone}
      onConfirm={onConfirm}
    />
  );
}

function ConfirmDialogContent({
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone,
  onConfirm,
}: {
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone: "danger" | "primary";
  onConfirm: () => Promise<void>;
}) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (isPending) return;
    setIsPending(true);
    setError(null);

    try {
      await onConfirm();
      onOpenChange(false);
    } catch (caught) {
      setError(
        getErrorMessage(
          caught,
          "The action could not be completed. Please try again.",
        ),
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!isPending) onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
      >
        <div className="flex flex-col items-center gap-3 px-6 pt-7 pb-6 text-center">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-full",
              tone === "danger"
                ? "bg-danger/10 text-danger"
                : "bg-surface-container text-primary",
            )}
          >
            <AlertCircle className="size-5" aria-hidden="true" />
          </span>
          <DialogHeader className="items-center gap-1.5 text-center">
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="max-w-xs text-sm leading-relaxed text-on-surface-variant">
              {description}
            </DialogDescription>
          </DialogHeader>
          {error && (
            <p
              role="alert"
              className="w-full rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
          <button
            type="button"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleConfirm}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-65",
              tone === "danger"
                ? "bg-danger text-white hover:bg-danger/90 dark:text-[#2a0a0a]"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            {isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {isPending ? "Please wait..." : confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Reusable formatters keep date rendering fast inside long lists/tables.
const dhakaDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

const dhakaDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
});

// Formats API date/ISO values in Asia/Dhaka for consistent Bangladesh time.
export function formatDhakaDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dhakaDateFormatter.format(date);
}

export function formatDhakaDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : dhakaDateTimeFormatter.format(date);
}
