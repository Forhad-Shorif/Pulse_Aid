"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Droplet,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import { authClient } from "@/lib/auth/client";
import { ROLE_LABELS } from "@/lib/constants/roles";
import type { SessionUser, UserRole } from "@/lib/types/auth-user";

import { dashboardPath } from "@/app/components/Dashboard-SideBar";

const cardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-4 transition-colors";

const RANGE_OPTIONS = ["Daily", "Weekly", "Monthly"] as const;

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

// What: shared overview for admin and volunteer portals (same Figma aggregate layout).
// Why: staff monitor request volume and urgent triage without exposing private data.
// How: renders KPI/chart shells with honest empty states until backend analytics
// arrives; the range toggle stays UI-only per backend allow-list contract.
export function StaffOverview({ role }: { role: "admin" | "volunteer" }) {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const name =
    user?.name?.trim() || (role === "admin" ? "Admin" : "Volunteer");
  const [range, setRange] = useState<(typeof RANGE_OPTIONS)[number]>("Weekly");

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
      href: role === "admin" ? dashboardPath(role, "all-users") : undefined,
      linkLabel: "View users",
    },
    {
      label: "Total Funding",
      caption: role === "admin" ? "Verified contributions" : "Staff aggregate view",
      icon: Wallet,
      href: undefined,
      linkLabel: "",
    },
    {
      label: "Total Blood Requests",
      caption: "All active and completed requests",
      icon: Droplet,
      href: dashboardPath(role, "all-blood-donation-requests"),
      linkLabel: "All requests",
    },
  ];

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
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    {kpi.label}
                  </p>
                  <p className="mt-0.5 font-heading text-2xl font-bold text-foreground">
                    —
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

      {/* Analytics overview shell */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Blood Donation Requests Overview
              </h2>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                Request volume over time from backend analytics
              </p>
            </div>
            <div
              role="group"
              aria-label="Analytics range"
              className="inline-flex rounded-full border border-outline-variant bg-surface-low p-1"
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={range === option}
                  onClick={() => setRange(option)}
                  className={
                    range === option
                      ? "rounded-full bg-surface-lowest px-3 py-1 text-xs font-semibold text-primary shadow-sm"
                      : "rounded-full px-3 py-1 text-xs font-medium text-on-surface-variant hover:text-foreground"
                  }
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-center">
            <BarChart3 className="size-6 text-primary" aria-hidden="true" />
            <p className="text-sm font-semibold text-foreground">
              No {range.toLowerCase()} analytics yet
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-on-surface-variant">
              Verified request volume will be charted here once the analytics API
              returns aggregate data.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-5">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Pending by Blood Group
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Active requests awaiting donor match
            </p>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant bg-surface-low/60 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-foreground">
              No pending breakdown yet
            </p>
            <p className="text-xs text-on-surface-variant">
              Group counts will appear after live requests load.
            </p>
          </div>
        </div>
      </section>

      {/* Urgent triage */}
      <section className="flex flex-col gap-4">
        <SectionHeader
          title="Urgent Pending Triage"
          description="Most time-sensitive requests needing donor coordination"
          href={dashboardPath(role, "all-blood-donation-requests")}
          linkLabel="View all requests"
        />
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 text-sm text-on-surface-variant">
          No urgent pending requests to review right now.
        </div>
      </section>
    </>
  );
}
