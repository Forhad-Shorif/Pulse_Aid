"use client";

import {
  CheckCircle2,
  Flag,
  Loader2,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  dashboardCardClass,
  dashboardInputClass,
  dashboardTextareaClass,
  EmptyState,
  ErrorState,
  FilterTabs,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
  StatusBadge,
} from "@/components/Dashboards/DashboardUi";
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
  applyReportAction,
  createReport,
  getReports,
} from "@/lib/api/Dashboard_Api";
import { authClient } from "@/lib/auth/client";
import { normalizeRole } from "@/lib/constants/roles";

type ReportAction = "verify" | "dismiss" | "resolve" | "escalate";

const ACTION_COPY: Record<
  ReportAction,
  { title: string; description: string; label: string; tone: "danger" | "primary" }
> = {
  verify: {
    title: "Verify this report?",
    description:
      "Confirm this report looks valid and mark it under review. You can then escalate it to the Admin team or dismiss it.",
    label: "Verify Report",
    tone: "primary",
  },
  dismiss: {
    title: "Dismiss this report?",
    description:
      "Mark this report as dismissed. The reported account will not be penalized.",
    label: "Dismiss Report",
    tone: "danger",
  },
  resolve: {
    title: "Resolve this report?",
    description:
      "Record the final decision for this verified report. The reported account may remain active.",
    label: "Resolve Report",
    tone: "primary",
  },
  escalate: {
    title: "Escalate this report?",
    description:
      "Escalate this verified case for urgent enforcement review by the Admin team.",
    label: "Escalate Report",
    tone: "danger",
  },
};

// Donor report form modal: reviewer is fixed by backend queue routing.
function ReportFormDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: () => void;
}) {
  const [reportedPerson, setReportedPerson] = useState("");
  const [issue, setIssue] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (reportedPerson.trim().length < 2) {
      setError("Please enter the reported person or account.");
      return;
    }
    if (issue.trim().length < 3) {
      setError("Please enter a short issue summary.");
      return;
    }
    if (details.trim().length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await createReport({
        reportedPerson: reportedPerson.trim(),
        issue: issue.trim(),
        details: details.trim(),
      });
      onOpenChange(false);
      onSubmitted();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not submit the report. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90svh] w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b border-outline-variant px-6 py-5 text-left">
          <DialogTitle className="font-heading text-lg font-bold">
            Report a Concern
          </DialogTitle>
          <DialogDescription className="text-xs text-on-surface-variant">
            Reports are routed to the Volunteer review queue. Do not include
            passwords or sensitive account secrets.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-y-auto">
          <div className="flex flex-col gap-4 px-6 py-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Reported Person / Account
              </span>
              <input
                type="text"
                value={reportedPerson}
                onChange={(event) => setReportedPerson(event.target.value)}
                placeholder="Name, email, or profile reference"
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Issue Summary
              </span>
              <input
                type="text"
                value={issue}
                onChange={(event) => setIssue(event.target.value)}
                placeholder="e.g., Fake request asking for money"
                className={dashboardInputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Details &amp; Evidence Description
              </span>
              <textarea
                rows={4}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="What happened, when, and how it can be verified..."
                className={dashboardTextareaClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
              >
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container disabled:opacity-50"
            >
              <XCircle className="size-4" aria-hidden="true" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="pulse-btn inline-flex h-10 items-center gap-1.5 px-5 text-sm font-semibold disabled:opacity-65"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Flag className="size-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReportsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const role =
    normalizeRole((session?.user as { role?: string } | undefined)?.role) ??
    "donor";

  const [formOpen, setFormOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    action: ReportAction;
    person: string;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const query = useApiQuery(
    sessionLoading ? null : `reports:${role}`,
    (signal) => getReports(signal, role === "donor" ? "my" : "queue"),
  );
  const allReports = query.data ?? [];

  const statuses = Array.from(
    new Set(allReports.map((report) => report.status).filter(Boolean)),
  );
  const reports =
    statusFilter === "all"
      ? allReports
      : allReports.filter((report) => report.status === statusFilter);

  // Role-specific allowed actions on each report; backend still enforces
  // assignment scope and rejects volunteer final resolution.
  function actionsFor(status: string): ReportAction[] {
    if (role === "volunteer") {
      if (status === "submitted" || status === "pending")
        return ["verify", "dismiss"];
      if (status === "under_review") return ["escalate", "dismiss"];
      return [];
    }
    if (role === "admin") {
      if (status === "resolved" || status === "dismissed") return [];
      if (status === "escalated") return ["resolve", "dismiss"];
      return ["resolve", "dismiss", "escalate"];
    }
    return [];
  }

  if (sessionLoading) return <LoadingPanel rows={4} />;

  const copy =
    role === "admin"
      ? {
          title: "Admin Reports Queue",
          description:
            "Review donor reports, handle escalated cases, and record final resolution decisions.",
        }
      : role === "volunteer"
        ? {
            title: "Volunteer Reports Review",
            description:
              "Review reports submitted by donors, verify valid cases, and escalate them to Admin for final action.",
          }
        : {
            title: "My Reports",
            description:
              "Report suspicious accounts or fake requests. Reports are routed to the Volunteer review queue.",
          };

  return (
    <>
      <PageHeader
        icon={Flag}
        title={copy.title}
        description={copy.description}
        action={
          role === "donor" ? (
            <button
              type="button"
              onClick={() => {
                setFormOpen(true);
                setNotice(null);
              }}
              className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <Flag className="size-4" aria-hidden="true" />
              Submit a Report
            </button>
          ) : undefined
        }
      />

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg border border-success/25 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {statuses.length > 0 && (
        <FilterTabs
          ariaLabel="Filter reports by status"
          options={[
            { label: "All", value: "all" },
            ...statuses.map((status) => ({
              label: status.replace(/_/g, " "),
              value: status,
            })),
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
        />
      )}

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={4} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : reports.length === 0 ? (
        <EmptyState
          title={
            role === "admin"
              ? "No verified reports pending"
              : role === "volunteer"
                ? "No reports to review"
                : "You have not submitted any reports"
          }
          description={
            role === "admin"
              ? "Reports verified by Volunteers will appear here for final resolution."
              : role === "volunteer"
                ? "Donor reports routed to the volunteer queue will appear here."
                : "If you see a fake request or suspicious account, submit a report so Volunteers can review it."
          }
          action={
            role === "donor" ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <Flag className="size-4" aria-hidden="true" />
                Submit a Report
              </button>
            ) : undefined
          }
        />
      ) : (
        <section className="flex flex-col gap-3">
          {reports.map((report) => {
            const actions = actionsFor(report.status);
            return (
              <article
                key={report.id}
                className={`${dashboardCardClass} flex flex-col gap-3 p-5`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={report.status} />
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      #{report.id}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-on-surface-variant">
                    {formatDhakaDate(report.createdAt)}
                  </span>
                </div>

                <div>
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {report.reportedPerson || "Unknown account"}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {report.issue || "No issue summary provided"}
                  </p>
                  {report.details && report.details !== report.issue && (
                    <p className="mt-1.5 rounded-lg bg-surface-low px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap text-on-surface-variant">
                      {report.details}
                    </p>
                  )}
                  {report.reporterName && role !== "donor" && (
                    <p className="mt-1 text-xs text-on-surface-variant">
                      Reported by {report.reporterName}
                    </p>
                  )}
                </div>

                {actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-3">
                    {actions.map((action) => (
                      <button
                        key={action}
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            id: report.id,
                            action,
                            person: report.reportedPerson,
                          })
                        }
                        className={
                          action === "dismiss" || action === "escalate"
                            ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/25 bg-danger/5 px-3.5 text-xs font-semibold text-danger hover:bg-danger/10"
                            : "pulse-btn inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-semibold"
                        }
                      >
                        {action === "dismiss" && (
                          <XCircle className="size-3.5" aria-hidden="true" />
                        )}
                        {action === "escalate" && (
                          <ShieldAlert className="size-3.5" aria-hidden="true" />
                        )}
                        {ACTION_COPY[action].label}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {formOpen && role === "donor" && (
        <ReportFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          onSubmitted={() => {
            setNotice("Report submitted to the Volunteer review queue.");
            query.refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title={
          pendingAction ? ACTION_COPY[pendingAction.action].title : ""
        }
        description={
          pendingAction
            ? `${ACTION_COPY[pendingAction.action].description} Target: ${pendingAction.person || "reported account"} (Report #${pendingAction.id}).`
            : ""
        }
        confirmLabel={
          pendingAction ? ACTION_COPY[pendingAction.action].label : "Confirm"
        }
        tone={pendingAction ? ACTION_COPY[pendingAction.action].tone : "danger"}
        onConfirm={async () => {
          if (!pendingAction) return;
          await applyReportAction(pendingAction.id, pendingAction.action);
          setNotice(
            `Report marked as ${
              pendingAction.action === "resolve"
                ? "resolved"
                : pendingAction.action === "dismiss"
                  ? "dismissed"
                  : pendingAction.action === "verify"
                    ? "verified and under review"
                    : "escalated"
            }.`,
          );
          query.refetch();
        }}
      />
    </>
  );
}
