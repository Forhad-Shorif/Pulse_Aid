"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Droplet,
  Loader2,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import {
  ErrorState,
  LoadingPanel,
  StatusBadge,
  formatDhakaDate,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getAllRequests, getVolunteerAnalytics } from "@/lib/api/Dashboard_Api";
import { authClient } from "@/lib/auth/client";
import { ROLE_LABELS } from "@/lib/constants/roles";
import type { SessionUser, UserRole } from "@/lib/types/auth-user";

import { dashboardPath } from "@/app/components/Dashboard-SideBar";

const cardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-4 transition-colors";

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
    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
        <p className="mt-0.5 text-xs text-on-surface-variant">{description}</p>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary hover:underline sm:self-auto"
        >
          {linkLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

// Short bucket label for daily/weekly (`YYYY-MM-DD`) and monthly (`YYYY-MM`)
// labels returned by the analytics API.
function formatBucketLabel(label: string): string {
  if (/^\d{4}-\d{2}$/.test(label)) {
    const date = new Date(`${label}-01T00:00:00Z`);
    return Number.isNaN(date.getTime())
      ? label
      : new Intl.DateTimeFormat("en-GB", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        }).format(date);
  }
  const date = new Date(`${label}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? label
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      }).format(date);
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
// How: volunteer KPIs/chart/triage come from live aggregate + pending request APIs;
// admin keeps the same shell until the admin analytics endpoint is connected.
export function StaffOverview({ role }: { role: "admin" | "volunteer" }) {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const name =
    user?.name?.trim() || (role === "admin" ? "Admin" : "Volunteer");
  const [range, setRange] = useState<AnalyticsRange>("week");
  const isVolunteer = role === "volunteer";

  // Volunteers receive aggregate analytics; admin query stays disabled here.
  const analyticsQuery = useApiQuery(
    isVolunteer ? `volunteer-analytics:${range}` : null,
    (signal) => getVolunteerAnalytics(range, signal),
  );
  const analytics = analyticsQuery.data;

  // Triage list uses the public-safe pending request DTO (no donor contacts).
  const triageQuery = useApiQuery(
    isVolunteer ? "volunteer-pending-triage" : null,
    (signal) => getAllRequests({ status: "pending", page: 1, limit: 5 }, signal),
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
      <section className="flex flex-col gap-2 border-b border-outline-variant pb-6">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-primary">
          <Activity className="size-3.5" aria-hidden="true" />
          {ROLE_LABELS[role as UserRole]} · {roleBadge}
        </span>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back, {name}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant">
          {intro}
        </p>
      </section>

      <section
        aria-label="Dashboard summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`${cardClass} flex flex-col gap-3`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface-variant">
                    {kpi.label}
                  </p>
                  <p className="mt-0.5 truncate font-heading text-2xl font-bold text-foreground">
                    {kpi.value}
                  </p>
                </div>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-container text-primary">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-on-surface-variant">{kpi.caption}</span>
                {kpi.href && kpi.linkLabel && (
                  <Link
                    href={kpi.href}
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline"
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
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Blood Donation Requests Overview
              </h2>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                Request volume created over time from backend analytics
                {isVolunteer && analyticsQuery.isLoading && analytics && (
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
                      ? "rounded-full bg-surface-lowest px-3 py-1 text-xs font-semibold text-primary shadow-sm"
                      : "rounded-full px-3 py-1 text-xs font-medium text-on-surface-variant hover:text-foreground"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {isVolunteer ? (
            analyticsQuery.isLoading && !analytics ? (
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-48 flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-xs text-on-surface-variant"
              >
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                Loading request analytics...
              </div>
            ) : analyticsQuery.error ? (
              <ErrorState
                message={analyticsQuery.error}
                onRetry={analyticsQuery.refetch}
              />
            ) : analytics ? (
              <div className="flex flex-1 flex-col gap-4">
                <div
                  role="img"
                  aria-label={`Request volume chart for the selected ${range} range`}
                  className="flex h-44 items-end gap-2 sm:gap-3"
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

                <div className="grid grid-cols-2 gap-2 border-t border-outline-variant pt-3 sm:grid-cols-4">
                  {STATUS_SUMMARY.map((item) => (
                    <div
                      key={item.countKey}
                      className="flex items-center justify-between gap-2 rounded-lg bg-surface-low px-3 py-2"
                    >
                      <StatusBadge status={item.status} />
                      <span className="font-mono text-sm font-bold text-foreground">
                        {analytics.statusCounts[item.countKey]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-center">
              <BarChart3 className="size-6 text-primary" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">
                Admin analytics not connected yet
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-on-surface-variant">
                The admin overview will show the same request volume chart once
                the admin analytics API is available.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-5">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Pending by Blood Group
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Active pending requests awaiting donor match
            </p>
          </div>

          {isVolunteer ? (
            analyticsQuery.isLoading && !analytics ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-xs text-on-surface-variant"
              >
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                Loading breakdown...
              </div>
            ) : analyticsQuery.error ? (
              <div
                role="alert"
                className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-danger/25 bg-danger/5 px-4 py-6 text-center"
              >
                <p className="text-xs font-medium text-danger">
                  {analyticsQuery.error}
                </p>
                <button
                  type="button"
                  onClick={analyticsQuery.refetch}
                  className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground hover:bg-surface-low"
                >
                  <RefreshCw className="size-3" aria-hidden="true" />
                  Retry
                </button>
              </div>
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
            ) : null
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-foreground">
                No pending breakdown yet
              </p>
              <p className="text-xs text-on-surface-variant">
                Group counts will appear after admin analytics load.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Urgent triage */}
      <section className="flex flex-col gap-4">
        <SectionHeader
          title="Urgent Pending Triage"
          description="Pending requests needing donor coordination"
          href={dashboardPath(role, "all-blood-donation-requests")}
          linkLabel="View all requests"
        />
        {isVolunteer ? (
          triageQuery.isLoading && !triageQuery.data ? (
            <LoadingPanel rows={2} />
          ) : triageQuery.error ? (
            <ErrorState message={triageQuery.error} onRetry={triageQuery.refetch} />
          ) : triageRequests.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 text-sm text-on-surface-variant">
              No urgent pending requests to review right now.
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {triageRequests.map((request) => (
                <li
                  key={request.id}
                  className={`${cardClass} flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/donation-requests/${encodeURIComponent(request.id)}`}
                        className="font-heading text-sm font-bold text-foreground hover:text-primary hover:underline"
                      >
                        {request.recipientName || "Unnamed recipient"}
                      </Link>
                      <StatusBadge status={request.status} />
                      <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        {request.bloodGroup || "—"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-on-surface-variant">
                      {[request.hospitalName, request.district, request.upazila]
                        .filter(Boolean)
                        .join(" · ") || "Location not specified"}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-on-surface-variant">
                    {formatDhakaDate(request.donationDate)}
                    {request.donationTime
                      ? ` · ${request.donationTime.slice(0, 5)}`
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 text-sm text-on-surface-variant">
            No urgent pending requests to review right now.
          </div>
        )}
      </section>
    </>
  );
}
