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
import type { SessionUser } from "@/lib/types/auth-user";

import { BloodAvailabilitySection } from "./Blood-Availability";
import { dashboardPath } from "@/app/components/Dashboard-SideBar";

const cardClass =
  "rounded-xl border border-outline-variant bg-surface-lowest p-3.5 transition-colors sm:p-4";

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
          className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-primary hover:underline sm:text-sm sm:self-auto"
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
      <section className="flex flex-col justify-between gap-3 border-b border-outline-variant pb-3.5 sm:gap-4 sm:pb-6 md:flex-row md:items-center">
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-2 py-0.5 text-[10px] font-semibold text-on-success-container sm:px-2.5 sm:py-1 sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Donor account active
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-info-container px-2 py-0.5 text-[10px] font-semibold text-on-info-container sm:px-2.5 sm:py-1 sm:text-[11px]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Verified donor network
            </span>
          </div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {name}
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-on-surface-variant sm:text-sm">
            Track your recent blood donation requests, coordinate with responding
            donors, and manage upcoming hospital schedules.
          </p>
        </div>

        <Link
          href={createRequestHref}
          className="pulse-btn inline-flex shrink-0 items-center justify-center gap-1.5 self-start px-3.5 py-2 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-3 sm:text-sm md:self-auto"
        >
          <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
          Create Donation Request
        </Link>
      </section>

      <section
        aria-label="Donor activity overview"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3"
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
              <p className="mt-0.5 font-heading text-xl font-bold text-foreground sm:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-info">
                Open your request list
              </p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-container text-primary sm:size-10">
              <Droplet className="size-4.5 sm:size-5" fill="currentColor" aria-hidden="true" />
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
              <p className="mt-0.5 font-heading text-xl font-bold text-foreground sm:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-on-surface-variant">
                View donation commitments
              </p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-info-container text-on-info-container sm:size-10">
              <HeartHandshake className="size-4.5 sm:size-5" aria-hidden="true" />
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
              <p className="mt-0.5 font-heading text-xl font-bold text-foreground sm:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[11px] text-on-surface-variant">
                Set last donation date in profile
              </p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-container text-on-success-container sm:size-10">
              <BadgeCheck className="size-4.5 sm:size-5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </section>

      {/* 90-day recovery informational card */}
      <section className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-sm font-bold text-foreground">
            90-Day Safe Recovery Window
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-2.5 py-1 font-mono text-[10px] text-on-surface-variant sm:text-[11px]">
            <Info className="size-3.5" aria-hidden="true" />
            Calculated from verified donation history
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full w-0 rounded-full bg-success" />
        </div>
        <p className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
          Your recovery timeline appears here after your first recorded donation.
          Final donation eligibility is always confirmed by the hospital blood bank.
        </p>
      </section>

      {/* Recent requests */}
      <section className="flex flex-col gap-3 sm:gap-4">
        <SectionHeader
          title="Recent Donation Requests"
          description="Showing your latest 3 blood donation requests"
          href={requestsHref}
          linkLabel="View my all request"
        />
        <div className="flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-7 text-center sm:gap-3.5 sm:px-6 sm:py-10">
          <span className="grid size-11 place-items-center rounded-full bg-surface-container text-primary sm:size-12">
            <Droplet className="size-4.5 sm:size-5" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
              No donation requests yet
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              When you create a blood donation request for a patient or hospital,
              your latest requests will appear here.
            </p>
          </div>
          <Link
            href={createRequestHref}
            className="pulse-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
            Create First Request
          </Link>
        </div>
      </section>

      {/* Accepted donations */}
      <section className="flex flex-col gap-3 border-t border-outline-variant pt-4 sm:gap-4 sm:pt-6">
        <SectionHeader
          title="Upcoming Accepted Donation"
          description="Blood requests from others that you committed to fulfill"
          href={donationsHref}
          linkLabel="View all my donations"
        />
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-3.5 text-xs text-on-surface-variant sm:p-5 sm:text-sm">
          No upcoming accepted donations yet. When you accept a patient request,
          the hospital location and schedule will appear here.
        </div>
      </section>

      <BloodAvailabilitySection />
    </>
  );
}
