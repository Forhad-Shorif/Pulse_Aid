"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Copy,
  HeartPulse,
  MapPin,
  Share2,
  ShieldCheck,
} from "lucide-react";

import {
  ErrorState,
  formatDhakaDate,
  LoadingPanel,
} from "@/components/Dashboards/DashboardUi";
import { LiveAvailabilityHighlights } from "@/components/Home-Page/LiveAvailabilityHighlights";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublicAvailabilityById } from "@/lib/api/Dashboard_Api";
import {
  BLOOD_GROUPS,
  CAN_DONATE_TO,
  isBloodGroup,
} from "@/lib/constants/blood";
import { buildAddressText } from "@/lib/utils/address";
import { copyToClipboard } from "@/lib/utils/clipboard";
import { showToast } from "@/lib/utils/toast";

const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm";

// What: public detail view for one live donor availability post.
// Why: gives patients the donor's readiness window, coverage area, compatible
// recipient groups, and consented contact actions from a shareable URL.
// How: fetches `/availability/:id` (active + consented posts only), renders
// loading/error states with retry, and uses clipboard helpers for contact
// actions and link sharing.
export function LiveAvailabilityDetailView({ postId }: { postId: string }) {
  const query = useApiQuery(`public:availability:${postId}`, (signal) =>
    getPublicAvailabilityById(postId, signal),
  );
  const post = query.data;

  async function copyText(text: string, successMessage: string) {
    if (!text.trim()) {
      showToast.error("Nothing available to copy.");
      return;
    }
    const copied = await copyToClipboard(text);
    if (copied) showToast.success(successMessage);
    else showToast.error("Could not copy. Please copy it manually.");
  }

  if (query.isLoading && !post) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-5 pb-12 sm:px-6 sm:py-8 sm:pb-20 md:py-12">
        <LoadingPanel rows={5} />
      </section>
    );
  }

  if (!post || query.error) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-8 pb-12 sm:px-6 sm:py-12 sm:pb-20 md:py-16">
        <ErrorState
          message={
            query.error ||
            "This availability post is no longer available. It may be paused, removed, or no longer shared publicly."
          }
          onRetry={query.refetch}
        />
        <div className="mt-4 flex justify-center sm:mt-6">
          <Link
            href="/live-availability"
            className="pulse-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <ArrowLeft className="size-3.5 sm:size-4" aria-hidden="true" />
            Live Availability Posts
          </Link>
        </div>
      </section>
    );
  }

  const donorGroup = isBloodGroup(post.bloodGroup) ? post.bloodGroup : null;
  const compatibleRecipients = donorGroup
    ? BLOOD_GROUPS.filter((group) => CAN_DONATE_TO[donorGroup].includes(group))
    : [];
  // Deduplicates the area when the donor already included the upazila/district.
  const locationText = buildAddressText(post.area, post.upazila, post.district);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-5 pb-12 sm:px-6 sm:py-8 sm:pb-20 md:py-12">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 sm:mb-6 sm:gap-3">
        <Link
          href="/live-availability"
          className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:gap-1.5 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 sm:size-4" aria-hidden="true" />
          Back to Live Availability Posts
        </Link>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 text-[10px] font-semibold text-on-success-container sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs">
            <span className="inline-block size-1.5 rounded-full bg-success" aria-hidden="true" />
            Available Now
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 text-[10px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-xs">
            <BadgeCheck className="size-3 sm:size-3.5" aria-hidden="true" />
            Verified Donor
          </span>
        </div>
      </div>

      <LiveAvailabilityHighlights className="mb-3.5 sm:mb-6" />

      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-6 lg:grid-cols-12">
        {/* Main editorial card */}
        <article className="order-2 flex flex-col gap-3.5 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-4 sm:rounded-2xl sm:p-5 lg:order-none lg:col-span-8">
          <header className="flex items-center justify-between gap-3 border-b border-outline-variant pb-3 sm:gap-4 sm:pb-4">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-4">
              <InitialsAvatar
                name={post.name}
                size="md"
                className="rounded-lg border-outline-variant sm:size-14 sm:rounded-2xl"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-semibold text-on-surface-variant sm:text-xs">
                  Live Availability Post
                </span>
                <h1 className="flex items-center gap-1 font-heading text-lg font-bold tracking-tight text-foreground sm:gap-1.5 sm:text-3xl">
                  <span className="truncate">{post.name}</span>
                  <BadgeCheck
                    className="size-4 shrink-0 text-primary sm:size-5"
                    aria-label="Verified donor"
                  />
                </h1>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-on-surface-variant sm:mt-1 sm:gap-1.5 sm:text-sm">
                  <MapPin className="size-3 shrink-0 text-primary sm:size-4" aria-hidden="true" />
                  {post.district} • {post.upazila}
                </p>
              </div>
            </div>
            <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg border border-outline-variant bg-surface-low sm:size-16 sm:rounded-xl">
              <span className="font-mono text-sm font-bold text-primary sm:text-lg">
                {post.bloodGroup}
              </span>
              <span className="text-[9px] font-semibold text-on-surface-variant sm:text-[10px]">
                Group
              </span>
            </div>
          </header>

          {/* Availability note */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <HeartPulse className="size-4 text-primary sm:size-5" aria-hidden="true" />
              <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg">
                Donor Availability Note
              </h2>
            </div>
            <p className="max-w-prose text-[13px] leading-relaxed text-pretty text-on-surface-variant sm:text-[15px]">
              {post.note || "No additional note shared by this donor."}
            </p>
          </div>

          {/* Preferred area + compatible groups share one compact row on tablet/desktop */}
          <div className="grid grid-cols-1 gap-3 border-t border-outline-variant pt-3.5 sm:gap-4 sm:pt-4 md:grid-cols-2">
            <div className="flex flex-col gap-2 sm:gap-2.5">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <MapPin className="size-4 text-primary sm:size-5" aria-hidden="true" />
                <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg">
                  Preferred Area &amp; Reach
                </h2>
              </div>
              <div className="flex flex-col gap-0.5 sm:gap-1">
                <p className="text-xs font-semibold text-foreground sm:text-sm">
                  {post.area || "Area not specified"}
                </p>
                <p className="text-[11px] text-on-surface-variant sm:text-xs">
                  District: {post.district} • Upazila: {post.upazila}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(locationText, "Donor location copied.")}
                className={`${secondaryBtn} w-fit`}
              >
                <Copy className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
                Copy Location
              </button>
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-surface-low p-3 sm:gap-2.5 sm:p-4">
              <h2 className="font-heading text-sm font-bold text-foreground sm:text-base">
                Compatible Recipient Blood Groups
              </h2>
              <p className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                Red blood cells from this donor are compatible with the following
                patient blood groups:
              </p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {compatibleRecipients.map((group) => (
                  <span
                    key={group}
                    className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-xs"
                  >
                    {group}
                  </span>
                ))}
              </div>
              <p className="text-[10px] leading-relaxed text-on-surface-variant sm:text-[11px]">
                Always complete hospital blood-bank cross-matching before
                transfusion.
              </p>
            </div>
          </div>

          {/* Post details */}
          <div className="flex flex-col gap-2 border-t border-outline-variant pt-3.5 sm:gap-2.5 sm:pt-4">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ShieldCheck className="size-4 text-primary sm:size-5" aria-hidden="true" />
              <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg">
                Availability Post Details
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:gap-1 sm:rounded-xl sm:p-3">
                <span className="font-mono text-xs font-bold text-foreground sm:text-base">
                  {post.bloodGroup}
                </span>
                <span className="text-[10px] text-on-surface-variant sm:text-xs">
                  Donor Blood Group
                </span>
              </div>
              <div className="order-2 flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:order-none sm:gap-1 sm:rounded-xl sm:p-3">
                <span className="text-xs font-bold text-foreground sm:text-base">
                  {formatDhakaDate(post.createdAt) || "Recently"}
                </span>
                <span className="text-[10px] text-on-surface-variant sm:text-xs">Posted</span>
              </div>
              <div className="order-3 col-span-2 flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:order-none sm:col-span-1 sm:gap-1 sm:rounded-xl sm:p-3">
                <span className="font-mono text-xs font-bold text-success sm:text-base">
                  {post.availableTime}
                </span>
                <span className="text-[10px] text-on-surface-variant sm:text-xs">
                  Availability Window
                </span>
              </div>
            </div>
            <p className="inline-flex items-start gap-1.5 text-[10px] leading-relaxed text-on-surface-variant sm:text-xs">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success sm:size-4" aria-hidden="true" />
              This is a voluntary readiness post, not a medical eligibility
              certification. Always complete hospital blood-bank screening.
            </p>
          </div>
        </article>

        {/* Right contact sidebar (shown first on mobile for quick contact) */}
        <aside className="order-1 flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-5 sm:rounded-2xl sm:p-5 md:p-6 lg:sticky lg:top-24 lg:order-none lg:col-span-4">
          <div className="flex flex-col gap-1 border-b border-outline-variant pb-2.5 sm:gap-1.5 sm:pb-4">
            <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
              Availability Window
            </span>
            <p className="font-mono text-sm font-bold text-success sm:text-base">
              {post.availableTime}
            </p>
            <p className="text-[11px] text-on-surface-variant sm:text-xs">
              Posted {formatDhakaDate(post.createdAt) || "recently"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:gap-1 sm:rounded-xl sm:p-3.5">
              <span className="text-[10px] font-semibold text-on-surface-variant sm:text-xs">
                Phone / WhatsApp
              </span>
              <a
                href={`tel:${post.phone.replace(/[^+\d]/g, "")}`}
                className="font-mono text-xs font-semibold text-foreground hover:text-primary sm:text-sm"
              >
                {post.phone}
              </a>
              <button
                type="button"
                onClick={() => copyText(post.phone, "Phone number copied.")}
                className="mt-0.5 inline-flex w-fit items-center gap-1 text-[10px] font-semibold text-primary hover:underline sm:mt-1 sm:gap-1.5 sm:text-xs"
              >
                <Copy className="size-3 sm:size-3.5" aria-hidden="true" />
                Copy number
              </button>
            </div>

            <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:gap-1 sm:rounded-xl sm:p-3.5">
              <span className="text-[10px] font-semibold text-on-surface-variant sm:text-xs">
                Email Address
              </span>
              <a
                href={`mailto:${post.email}`}
                className="text-xs font-semibold break-all text-foreground hover:text-primary sm:text-sm"
              >
                {post.email}
              </a>
              <button
                type="button"
                onClick={() => copyText(post.email, "Email address copied.")}
                className="mt-0.5 inline-flex w-fit items-center gap-1 text-[10px] font-semibold text-primary hover:underline sm:mt-1 sm:gap-1.5 sm:text-xs"
              >
                <Copy className="size-3 sm:size-3.5" aria-hidden="true" />
                Copy email
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() =>
                copyText(window.location.href, "Availability post link copied.")
              }
              className={`${secondaryBtn} w-full`}
            >
              <Share2 className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Share Availability Link
            </button>
          </div>

          <div className="flex flex-col gap-0.5 rounded-lg bg-surface-low p-2.5 text-[10px] leading-relaxed text-on-surface-variant sm:gap-1 sm:rounded-xl sm:p-3.5 sm:text-xs">
            <span className="font-semibold text-foreground">
              Voluntary Donation Policy
            </span>
            PulseAid donors volunteer freely. Always complete hospital
            blood-bank cross-matching before transfusion.
          </div>
        </aside>
      </div>
    </section>
  );
}
