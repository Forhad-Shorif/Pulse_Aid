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
  "rounded-xl border border-outline-variant bg-surface-lowest p-3 transition-colors sm:p-3.5 lg:p-4";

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
        <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg lg:text-xl">{title}</h2>
        <p className="mt-0.5 text-[11px] text-on-surface-variant sm:text-xs">{description}</p>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 self-start text-[11px] font-semibold text-primary hover:underline sm:gap-1.5 sm:self-auto sm:text-xs lg:text-sm"
        >
          {linkLabel}
          <ArrowRight className="size-3.5 sm:size-4" aria-hidden="true" />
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
      <section className="flex flex-col justify-between gap-2.5 border-b border-outline-variant pb-3 sm:gap-3 sm:pb-4 md:flex-row md:items-center md:pb-6">
        <div className="flex flex-col gap-1 sm:gap-1.5">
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
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
            Welcome back, {name}
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-on-surface-variant lg:text-sm">
            Track your recent blood donation requests, coordinate with responding
            donors, and manage upcoming hospital schedules.
          </p>
        </div>

        <Link
          href={createRequestHref}
          className="pulse-btn inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start px-3 text-xs font-semibold sm:h-auto sm:gap-2 sm:px-4 sm:py-2.5 md:self-auto lg:text-sm"
        >
          <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
          Create Donation Request
        </Link>
      </section>

      <section
        aria-label="Donor activity overview"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5"
      >
        <Link
          href={requestsHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
                My Requests
              </p>
              <p className="mt-0.5 font-heading text-lg font-bold text-foreground sm:text-xl lg:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[10px] text-info sm:text-[11px]">
                Open your request list
              </p>
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-container text-primary sm:size-9 lg:size-10">
              <Droplet className="size-4 sm:size-4.5 lg:size-5" fill="currentColor" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          href={donationsHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
                Accepted to Donate
              </p>
              <p className="mt-0.5 font-heading text-lg font-bold text-foreground sm:text-xl lg:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[10px] text-on-surface-variant sm:text-[11px]">
                View donation commitments
              </p>
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-info-container text-on-info-container sm:size-9 lg:size-10">
              <HeartHandshake className="size-4 sm:size-4.5 lg:size-5" aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          href={profileHref}
          className={`${cardClass} hover:border-primary/50`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
                Donation Status
              </p>
              <p className="mt-0.5 font-heading text-lg font-bold text-foreground sm:text-xl lg:text-2xl">
                —
              </p>
              <p className="mt-0.5 text-[10px] text-on-surface-variant sm:text-[11px]">
                Set last donation date in profile
              </p>
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success-container text-on-success-container sm:size-9 lg:size-10">
              <BadgeCheck className="size-4 sm:size-4.5 lg:size-5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </section>

      {/* 90-day recovery informational card */}
      <section className="flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:gap-3 sm:p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-[13px] font-bold text-foreground sm:text-sm">
            90-Day Safe Recovery Window
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-2 py-0.5 font-mono text-[10px] text-on-surface-variant sm:px-2.5 sm:py-1 sm:text-[11px]">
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
      <section className="flex flex-col gap-2.5 sm:gap-3 lg:gap-4">
        <SectionHeader
          title="Recent Donation Requests"
          description="Showing your latest 3 blood donation requests"
          href={requestsHref}
          linkLabel="View my all request"
        />
        <div className="flex flex-col items-center gap-2.5 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-5 text-center sm:gap-3 sm:px-6 sm:py-7 lg:py-10">
          <span className="grid size-9 place-items-center rounded-full bg-surface-container text-primary sm:size-11 lg:size-12">
            <Droplet className="size-4 sm:size-4.5 lg:size-5" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
              No donation requests yet
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant sm:mt-1.5 lg:text-sm">
              When you create a blood donation request for a patient or hospital,
              your latest requests will appear here.
            </p>
          </div>
          <Link
            href={createRequestHref}
            className="pulse-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-semibold sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs lg:text-sm"
          >
            <PlusCircle className="size-3.5 sm:size-4" aria-hidden="true" />
            Create First Request
          </Link>
        </div>
      </section>

      {/* Accepted donations */}
      <section className="flex flex-col gap-2.5 border-t border-outline-variant pt-3 sm:gap-3 sm:pt-4 lg:gap-4 lg:pt-6">
        <SectionHeader
          title="Upcoming Accepted Donation"
          description="Blood requests from others that you committed to fulfill"
          href={donationsHref}
          linkLabel="View all my donations"
        />
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-3 text-xs leading-relaxed text-on-surface-variant sm:p-4 lg:p-5 lg:text-sm">
          No upcoming accepted donations yet. When you accept a patient request,
          the hospital location and schedule will appear here.
        </div>
      </section>

      <BloodAvailabilitySection />
    </>
  );
}
