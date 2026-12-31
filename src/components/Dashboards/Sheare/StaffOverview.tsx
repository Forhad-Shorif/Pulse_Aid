"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Droplet,
  Eye,
  Loader2,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import {
  ConfirmDialog,
  ErrorState,
  LoadingPanel,
  StatusBadge,
  formatDhakaDate,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import {
  deleteAdminRequest,
  getAdminAnalytics,
  getAdminRequests,
  getAllRequests,
  getVolunteerAnalytics,
} from "@/lib/api/Dashboard_Api";
import { authClient } from "@/lib/auth/client";
import { ROLE_LABELS } from "@/lib/constants/roles";
import type { SessionUser } from "@/lib/types/auth-user";
import type { BloodRequest } from "@/lib/types/blood-request";

import { dashboardPath } from "@/app/components/Dashboard-SideBar";

const cardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-3 transition-colors sm:p-4";

// Compact triage card keeps four columns readable without wasted vertical space.
const triageCardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-2.5 transition-colors sm:p-3";

// Selector labels map to the backend analytics range keys.
const RANGE_OPTIONS = [
  { label: "Daily", value: "day" },
  { label: "Weekly", value: "week" },
  { label: "Monthly", value: "month" },
] as const;

type AnalyticsRange = (typeof RANGE_OPTIONS)[number]["value"];

// Status chips shown under the request trend chart.
const STATUS_SUMMARY = [
  { label: "Pending", status: "pending", countKey: "pending" },
  { label: "In Progress", status: "in_progress", countKey: "inprogress" },
  { label: "Done", status: "done", countKey: "done" },
  { label: "Canceled", status: "canceled", countKey: "canceled" },
] as const;

// Reusable section heading with an optional right-side link.
function SectionHeader({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-end sm:gap-2">
      <div>
        <h2 className="font-heading text-base font-bold text-foreground sm:text-xl">{title}</h2>
        <p className="mt-0.5 text-[11px] text-on-surface-variant sm:text-xs">{description}</p>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex h-7 items-center gap-1.5 self-start rounded-lg bg-primary/10 px-2.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:h-8 sm:px-3 sm:text-xs sm:self-auto"
        >
          {linkLabel}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

// Reusable formatters for analytics bucket labels.
const monthLabelFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

const dayLabelFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

// Short bucket label for daily/weekly (`YYYY-MM-DD`) and monthly (`YYYY-MM`)
// labels returned by the analytics API.
function formatBucketLabel(label: string): string {
  const monthly = /^\d{4}-\d{2}$/.test(label);
  const date = new Date(monthly ? `${label}-01T00:00:00Z` : `${label}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return label;
  return (monthly ? monthLabelFormatter : dayLabelFormatter).format(date);
}

// Reusable loading panel for the analytics widgets.
function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-xs text-on-surface-variant"
    >
      <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
      {label}
    </div>
  );
}

// Formats KPI counts/currency without inventing a value for missing data.
function formatKpi(value: number | undefined, currency = false): string {
  if (value === undefined) return "—";
  return currency
    ? `৳${value.toLocaleString("en-BD", { maximumFractionDigits: 2 })}`
    : value.toLocaleString("en-BD");
}

// What: shared overview for admin and volunteer portals (same Figma aggregate layout).
// Why: staff monitor request volume and urgent triage without exposing private data.
// How: each role calls its own analytics and pending triage endpoint; both return
// the same safe aggregate and request DTO shapes.
export function StaffOverview({ role }: { role: "admin" | "volunteer" }) {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const name =
    user?.name?.trim() || (role === "admin" ? "Admin" : "Volunteer");
  const [range, setRange] = useState<AnalyticsRange>("week");
  // Admin-only triage deletion goes through the shared confirm dialog.
  const [deleting, setDeleting] = useState<BloodRequest | null>(null);
  const isAdmin = role === "admin";
  const isVolunteer = role === "volunteer";

  // Each role reads its own aggregate endpoint so admin totals are authorized.
  const analyticsQuery = useApiQuery(
    `${role}-analytics:${range}`,
    (signal) =>
      role === "admin"
        ? getAdminAnalytics(range, signal)
        : getVolunteerAnalytics(range, signal),
  );
  const analytics = analyticsQuery.data;

  // Pending triage uses each role's safe request list endpoint.
  const triageQuery = useApiQuery(
    `${role}-pending-triage`,
    (signal) =>
      role === "admin"
        ? getAdminRequests({ status: "pending", page: 1, limit: 5 }, signal)
        : getAllRequests({ status: "pending", page: 1, limit: 5 }, signal),
  );
  const triageRequests = triageQuery.data?.items ?? [];

  const roleBadge =
    role === "admin" ? "Platform Administration" : "Volunteer Coordinator";
  const intro =
    role === "admin"
      ? "Monitor registered donors, total platform funding, and blood donation request volume across all districts."
      : "Monitor platform-wide blood requests, coordinate donation status updates, and stay connected with hospitals.";

  const kpis = [
    {
      label: "Total Donors",
      caption: "Registered donor network",
      icon: Users,
      href: isVolunteer ? undefined : dashboardPath(role, "all-users"),
      linkLabel: "View users",
      value: formatKpi(analytics?.totals.totalDonors),
    },
    {
      label: "Total Funding",
      caption:
        role === "admin" ? "Verified contributions" : "Verified funding aggregate",
      icon: Wallet,
      href: undefined,
      linkLabel: "",
      value: formatKpi(analytics?.totals.totalFunding, true),
    },
    {
      label: "Total Blood Requests",
      caption: "All active and completed requests",
      icon: Droplet,
      href: dashboardPath(role, "all-blood-donation-requests"),
      linkLabel: "All requests",
      value: formatKpi(analytics?.totals.totalRequests),
    },
  ];

  const trend = analytics?.trend ?? [];
  const maxTrend = Math.max(1, ...trend.map((point) => point.count));
  const groups = analytics?.pendingByGroup ?? [];
  const maxGroup = Math.max(1, ...groups.map((group) => group.count));
  const totalPending = groups.reduce((sum, group) => sum + group.count, 0);

  return (
    <>
      <section className="flex flex-col gap-1.5 border-b border-outline-variant pb-3 sm:gap-2 sm:pb-4 md:pb-6">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-low px-2.5 py-0.5 text-[10px] font-semibold text-primary sm:py-1 sm:text-[11px]">
          <Activity className="size-3.5" aria-hidden="true" />
          {ROLE_LABELS[role]} · {roleBadge}
        </span>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
          Welcome back, {name}
        </h1>
        <p className="max-w-2xl text-xs leading-relaxed text-on-surface-variant sm:text-sm">
          {intro}
        </p>
      </section>

      <section
        aria-label="Dashboard summary"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`${cardClass} flex flex-col gap-2 sm:gap-3`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
                    {kpi.label}
                  </p>
                  <p className="mt-0.5 truncate font-heading text-xl font-bold text-foreground sm:text-2xl">
                    {kpi.value}
                  </p>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-container text-primary sm:size-9">
                  <Icon className="size-4 sm:size-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-on-surface-variant">{kpi.caption}</span>
                {kpi.href && kpi.linkLabel && (
                  <Link
                    href={kpi.href}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {kpi.linkLabel}
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Analytics overview */}
      <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:gap-4 sm:p-4 lg:col-span-2 lg:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
                Blood Donation Requests Overview
              </h2>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant sm:text-xs">
                Request volume created over time from backend analytics
                {analyticsQuery.isLoading && analytics && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 text-primary"
                  >
                    <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                    Updating...
                  </span>
                )}
              </p>
            </div>
            <div
              role="group"
              aria-label="Analytics range"
              className="inline-flex rounded-full border border-outline-variant bg-surface-low p-1"
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={range === option.value}
                  onClick={() => setRange(option.value)}
                  className={
                    range === option.value
                      ? "rounded-full bg-surface-lowest px-2.5 py-1 text-[11px] font-semibold text-primary shadow-sm sm:px-3 sm:text-xs"
                      : "rounded-full px-2.5 py-1 text-[11px] font-medium text-on-surface-variant hover:text-foreground sm:px-3 sm:text-xs"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {analyticsQuery.isLoading && !analytics ? (
            <LoadingBlock label="Loading request analytics..." />
          ) : analyticsQuery.error ? (
            <ErrorState
              message={analyticsQuery.error}
              onRetry={analyticsQuery.refetch}
            />
          ) : analytics ? (
            <div className="flex flex-1 flex-col gap-3 sm:gap-4">
              <div
                role="img"
                aria-label={`Request volume chart for the selected ${range} range`}
                className="flex h-36 items-end gap-1.5 sm:h-44 sm:gap-3"
              >
                {trend.map((point) => {
                  const height =
                    point.count === 0
                      ? 4
                      : Math.max(8, Math.round((point.count / maxTrend) * 120));
                  const readable = formatBucketLabel(point.label);
                  return (
                    <div
                      key={point.label}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                      title={`${readable}: ${point.count} request${point.count === 1 ? "" : "s"}`}
                    >
                      <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
                        {point.count}
                      </span>
                      <div className="flex h-32 w-full items-end justify-center">
                        <div
                          className={
                            point.count === 0
                              ? "w-full max-w-8 rounded-t-md bg-surface-container"
                              : "w-full max-w-8 rounded-t-md bg-primary"
                          }
                          style={{ height: `${height}px` }}
                        />
                      </div>
                      <span className="max-w-full truncate font-mono text-[10px] text-on-surface-variant">
                        {readable}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-1.5 border-t border-outline-variant pt-2.5 sm:grid-cols-4 sm:gap-2 sm:pt-3">
                {STATUS_SUMMARY.map((item) => (
                  <div
                    key={item.countKey}
                    className="flex items-center justify-between gap-1.5 rounded-lg bg-surface-low px-2 py-1.5 sm:gap-2 sm:px-3 sm:py-2"
                  >
                    <StatusBadge status={item.status} />
                    <span className="font-mono text-xs font-bold text-foreground sm:text-sm">
                      {analytics.statusCounts[item.countKey]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:gap-3 sm:p-4 lg:p-5">
          <div>
            <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Pending by Blood Group
            </h2>
            <p className="mt-0.5 text-[11px] text-on-surface-variant sm:text-xs">
              Active pending requests awaiting donor match
            </p>
          </div>

          {analyticsQuery.isLoading && !analytics ? (
            <LoadingBlock label="Loading breakdown..." />
          ) : analyticsQuery.error ? (
            <ErrorState
              message={analyticsQuery.error}
              onRetry={analyticsQuery.refetch}
            />
          ) : analytics ? (
            <div className="flex flex-1 flex-col gap-3">
              <ul className="flex flex-col gap-2.5">
                {groups.map((group) => (
                  <li key={group.bloodGroup} className="flex items-center gap-3">
                    <span className="w-11 shrink-0 font-mono text-xs font-semibold text-foreground">
                      {group.bloodGroup}
                    </span>
                    <div
                      className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width:
                            group.count === 0
                              ? "0%"
                              : `${Math.max(8, Math.round((group.count / maxGroup) * 100))}%`,
                        }}
                      />
                    </div>
                    <span className="w-7 shrink-0 text-right font-mono text-xs text-on-surface-variant">
                      {group.count}
                    </span>
                  </li>
                ))}
              </ul>
              {totalPending === 0 && (
                <p className="rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-3 py-2 text-center text-[11px] text-on-surface-variant">
                  No pending requests across any blood group right now.
                </p>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {/* Urgent triage */}
      <section className="flex flex-col gap-3 sm:gap-4">
        <SectionHeader
          title="Urgent Pending Triage"
          description="Pending requests needing donor coordination"
          href={dashboardPath(role, "all-blood-donation-requests")}
          linkLabel="View all requests"
        />
        {triageQuery.isLoading && !triageQuery.data ? (
          <LoadingPanel rows={2} />
        ) : triageQuery.error ? (
          <ErrorState message={triageQuery.error} onRetry={triageQuery.refetch} />
        ) : triageRequests.length === 0 ? (
          <div className="rounded-xl border border-outline-variant bg-surface-lowest p-3.5 text-xs text-on-surface-variant sm:p-5 sm:text-sm">
            No urgent pending requests to review right now.
          </div>
        ) : (
          <ul
            className={`grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 ${
              isAdmin ? "lg:grid-cols-4" : "lg:grid-cols-3"
            }`}
          >
            {triageRequests.map((request) => (
              <li
                key={request.id}
                className={`${triageCardClass} flex flex-col gap-2`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/donation-requests/${encodeURIComponent(request.id)}`}
                      className="max-w-full truncate font-heading text-xs font-bold text-foreground hover:text-primary hover:underline sm:text-sm"
                    >
                      {request.recipientName || "Unnamed recipient"}
                    </Link>
                    <StatusBadge
                      status={request.status}
                      className="px-1.5 py-0.5 text-[10px]"
                    />
                    <span className="rounded-full bg-surface-container px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      {request.bloodGroup || "—"}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-col text-[11px] leading-snug text-on-surface-variant">
                    <span className="truncate font-medium text-foreground">
                      {request.upazila || "—"}
                    </span>
                    <span className="truncate">{request.district || "—"}</span>
                  </div>
                </div>
                {/* Date/time gets its own line so it stays visible at every breakpoint. */}
                <p className="mt-auto font-mono text-[10px] leading-snug whitespace-nowrap text-on-surface-variant">
                  {formatDhakaDate(request.donationDate)}
                  {request.donationTime
                    ? ` · ${request.donationTime.slice(0, 5)}`
                    : ""}
                </p>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/donation-requests/${encodeURIComponent(request.id)}`}
                    className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-lg bg-primary/10 px-2.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <Eye className="size-3" aria-hidden="true" />
                    View
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setDeleting(request)}
                      aria-label={`Delete request for ${request.recipientName || "this recipient"}`}
                      title="Delete request"
                      className="grid size-7 shrink-0 place-items-center rounded-lg border border-danger/25 bg-danger/5 text-danger transition-colors hover:bg-danger/10"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isAdmin && (
        <ConfirmDialog
          open={Boolean(deleting)}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          title="Delete donation request?"
          description={
            deleting
              ? `Are you sure you want to delete the blood donation request for ${deleting.recipientName || "this recipient"}? Any active donor commitment will be canceled and this request will be hidden from the queue.`
              : ""
          }
          confirmLabel="Confirm Delete"
          onConfirm={async () => {
            if (!deleting) return;
            try {
              await deleteAdminRequest(deleting.id);
              triageQuery.refetch();
              analyticsQuery.refetch();
            } catch (caught) {
              // Refresh stale triage data while the dialog still shows the error.
              if (caught instanceof ApiError && caught.status === 409) {
                triageQuery.refetch();
                analyticsQuery.refetch();
              }
              throw caught;
            }
          }}
        />
      )}
    </>
  );
}
