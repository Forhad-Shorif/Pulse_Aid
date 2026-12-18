"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Droplet,
  HeartHandshake,
  Info,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth/client";
import type { SessionUser } from "@/lib/constants/roles";

import { dashboardPath } from "../Shared/DashboardNavItems";

const cardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-4 transition-colors";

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

// What: donor dashboard home from Figma donor_dashboard_home.
// Why: gives donors an honest overview even before backend analytics arrives.
// How: shows session greeting, empty-state widgets and role-scoped navigation
// links; live counts/requests will replace the dashes once the API is connected.
export function DonorsOverview() {
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const name = user?.name?.trim() || "Donor";

  const createRequestHref = dashboardPath("donor", "create-donation-request");
  const requestsHref = dashboardPath("donor", "my-donation-requests");
  const donationsHref = dashboardPath("donor", "my-donations");
  const profileHref = dashboardPath("donor", "profile");

  return (
    <>
      <section className="flex flex-col justify-between gap-4 border-b border-outline-variant pb-6 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-2.5 py-1 text-[11px] font-semibold text-on-success-container">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Donor account active
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-info-container px-2.5 py-1 text-[11px] font-semibold text-on-info-container">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Verified donor network
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant">
            Track your recent blood donation requests, coordinate with responding
            donors, and manage upcoming hospital schedules.
          </p>
        </div>

        <Link
          href={createRequestHref}
          className="pulse-btn inline-flex shrink-0 items-center justify-center gap-2 px-5 py-3 text-sm font-semibold"
        >
          <PlusCircle className="size-4" aria-hidden="true" />
          Create Donation Request
        </Link>
      </section>

      <section
        aria-label="Donor activity overview"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <Link
          href={requestsHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                My Requests
              </p>
              <p className="mt-0.5 font-heading text-2xl font-bold text-foreground">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-info">
                Open your request list
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-container text-primary">
              <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          href={donationsHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                Accepted to Donate
              </p>
              <p className="mt-0.5 font-heading text-2xl font-bold text-foreground">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-on-surface-variant">
                View donation commitments
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-info-container text-on-info-container">
              <HeartHandshake className="size-5" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          href={profileHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                Donation Status
              </p>
              <p className="mt-0.5 font-heading text-2xl font-bold text-foreground">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-on-surface-variant">
                Set last donation date in profile
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-container text-on-success-container">
              <BadgeCheck className="size-5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </section>

      {/* 90-day recovery informational card */}
      <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-sm font-bold text-foreground">
            90-Day Safe Recovery Window
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-2.5 py-1 font-mono text-[11px] text-on-surface-variant">
            <Info className="size-3.5" aria-hidden="true" />
            Calculated from verified donation history
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full w-0 rounded-full bg-success" />
        </div>
        <p className="text-xs leading-relaxed text-on-surface-variant">
          Your recovery timeline appears here after your first recorded donation.
          Final donation eligibility is always confirmed by the hospital blood bank.
        </p>
      </section>

      {/* Recent requests */}
      <section className="flex flex-col gap-4">
        <SectionHeader
          title="Recent Donation Requests"
          description="Showing your latest 3 blood donation requests"
          href={requestsHref}
          linkLabel="View my all request"
        />
        <div className="flex flex-col items-center gap-3.5 rounded-xl border border-outline-variant bg-surface-lowest px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
            <Droplet className="size-5" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h3 className="font-heading text-base font-bold text-foreground">
              No donation requests yet
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
              When you create a blood donation request for a patient or hospital,
              your latest requests will appear here.
            </p>
          </div>
          <Link
            href={createRequestHref}
            className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <PlusCircle className="size-4" aria-hidden="true" />
            Create First Request
          </Link>
        </div>
      </section>

      {/* Accepted donations */}
      <section className="flex flex-col gap-4 border-t border-outline-variant pt-6">
        <SectionHeader
          title="Upcoming Accepted Donation"
          description="Blood requests from others that you committed to fulfill"
          href={donationsHref}
          linkLabel="View all my donations"
        />
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 text-sm text-on-surface-variant">
          No upcoming accepted donations yet. When you accept a patient request,
          the hospital location and schedule will appear here.
        </div>
      </section>

      {/* Blood availability posts */}
      <section className="flex flex-col gap-4 border-t border-outline-variant pt-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              My Blood Availability Posts
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Let nearby patients find your area and contact you directly by phone or email
            </p>
          </div>
          <Link
            href={donationsHref}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:self-auto"
          >
            <PlusCircle className="size-4" aria-hidden="true" />
            Post I Can Donate
          </Link>
        </div>
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 text-sm text-on-surface-variant">
          No availability posts yet. Share your area and availability window from
          your donations page when you are ready to donate.
        </div>
      </section>
    </>
  );
}
