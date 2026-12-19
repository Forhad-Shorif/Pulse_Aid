"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Copy,
  HeartPulse,
  Mail,
  MapPin,
  PhoneCall,
  Share2,
  ShieldCheck,
} from "lucide-react";

import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import {
  BLOOD_GROUPS,
  CAN_DONATE_TO,
} from "@/lib/constants/blood";
import { AVAILABILITY_POSTS } from "@/lib/data/public-demo";
import { copyToClipboard } from "@/lib/utils/clipboard";
import { showToast } from "@/lib/utils/toast";

const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-low px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40";

// What: public detail view for one live donor availability post.
// Why: gives patients the donor's readiness history, coverage area, compatible
// recipient groups, and direct contact actions from a shareable URL.
// How: looks up the post from the local preview dataset by route id, renders
// an honest not-found state when missing, and uses clipboard helpers for
// location, phone, email, and link sharing.
export function LiveAvailabilityDetailView({ postId }: { postId: string }) {
  const post = AVAILABILITY_POSTS.find((item) => item.id === postId);

  async function copyText(text: string, successMessage: string) {
    if (!text.trim()) {
      showToast.error("Nothing available to copy.");
      return;
    }
    const copied = await copyToClipboard(text);
    if (copied) showToast.success(successMessage);
    else showToast.error("Could not copy. Please copy it manually.");
  }

  if (!post) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border border-outline-variant bg-surface-lowest px-6 py-12 text-center"
        >
          <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
            <AlertCircle className="size-6" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h1 className="font-heading text-xl font-bold text-foreground">
              Availability post not found
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
              This donor availability post may have expired or been removed.
              Browse all live availability posts to find an available donor.
            </p>
          </div>
          <Link
            href="/live-availability"
            className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Live Availability Posts
          </Link>
        </div>
      </section>
    );
  }

  const compatibleRecipients = BLOOD_GROUPS.filter((group) =>
    CAN_DONATE_TO[post.bloodGroup].includes(group),
  );
  const locationText = `${post.area}, ${post.upazila}, ${post.district}`;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/live-availability"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Live Availability Posts
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-xs font-semibold text-on-success-container">
            <span className="inline-block size-1.5 rounded-full bg-success" aria-hidden="true" />
            Available Now
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-3 py-1 text-xs font-semibold text-primary">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Verified Donor
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main editorial card */}
        <article className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 md:gap-8 md:p-8 lg:col-span-8">
          <header className="flex flex-col gap-4 border-b border-outline-variant pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <InitialsAvatar
                name={post.name}
                size="xl"
                className="rounded-2xl border-outline-variant"
              />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Live Availability Post
                </span>
                <h1 className="flex items-center gap-1.5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  <span className="truncate">{post.name}</span>
                  <BadgeCheck
                    className="size-5 shrink-0 text-primary"
                    aria-label="Verified donor"
                  />
                </h1>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-on-surface-variant">
                  <MapPin className="size-4 text-primary" aria-hidden="true" />
                  {post.district} • {post.upazila}
                </p>
              </div>
            </div>
            <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border border-outline-variant bg-surface-low">
              <span className="font-mono text-lg font-bold text-primary">
                {post.bloodGroup}
              </span>
              <span className="text-[10px] font-semibold text-on-surface-variant">
                Group
              </span>
            </div>
          </header>

          {/* Availability note */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <HeartPulse className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-foreground">
                Donor Availability Note
              </h2>
            </div>
            <p className="max-w-prose text-[15px] leading-relaxed text-pretty text-on-surface-variant">
              {post.note}
            </p>
          </div>

          {/* Preferred area */}
          <div className="flex flex-col gap-3 border-t border-outline-variant pt-6">
            <div className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-foreground">
                Preferred Area &amp; Reach
              </h2>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">{post.area}</p>
              <p className="text-sm text-on-surface-variant">{post.hospitals}</p>
              <p className="text-xs text-on-surface-variant">
                District: {post.district} • Upazila: {post.upazila}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(locationText, "Donor location copied.")}
              className={`${secondaryBtn} w-fit`}
            >
              <Copy className="size-4 text-primary" aria-hidden="true" />
              Copy Location
            </button>
          </div>

          {/* Readiness & history */}
          <div className="flex flex-col gap-3 border-t border-outline-variant pt-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-foreground">
                Readiness &amp; Donation History
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
                <span className="font-mono text-base font-bold text-foreground tabular-nums">
                  {post.donations}
                </span>
                <span className="text-xs text-on-surface-variant">
                  Completed Donations
                </span>
              </div>
              <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
                <span className="font-mono text-base font-bold text-foreground tabular-nums">
                  ~{post.responseMinutes} min
                </span>
                <span className="text-xs text-on-surface-variant">
                  Usually replies in
                </span>
              </div>
              <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  90-day recovery cleared
                </span>
                <span className="text-xs leading-relaxed text-on-surface-variant">
                  {post.lastDonated}
                </span>
              </div>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
              <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              BMDC-aligned 90-day eligibility verified
            </p>
          </div>

          {/* Compatible recipient groups */}
          <div className="flex flex-col gap-3 border-t border-outline-variant pt-6">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Compatible Recipient Blood Groups
            </h2>
            <p className="text-sm text-on-surface-variant">
              Red blood cells from this donor are compatible with the following
              patient blood groups:
            </p>
            <div className="flex flex-wrap gap-2">
              {compatibleRecipients.map((group) => (
                <span
                  key={group}
                  className="rounded-full border border-outline-variant bg-surface-low px-3.5 py-1.5 font-mono text-xs font-semibold text-primary"
                >
                  {group}
                </span>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-on-surface-variant">
              Always complete hospital blood-bank cross-matching before
              transfusion.
            </p>
          </div>
        </article>

        {/* Right contact sidebar */}
        <aside className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
          <div className="flex flex-col gap-1.5 border-b border-outline-variant pb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Availability Window
            </span>
            <p className="font-mono text-base font-bold text-success">
              {post.window}
            </p>
            <p className="text-xs text-on-surface-variant">{post.postedAt}</p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
              <span className="text-xs font-semibold text-on-surface-variant">
                Phone / WhatsApp
              </span>
              <a
                href={`tel:${post.phone.replace(/[^+\d]/g, "")}`}
                className="font-mono text-sm font-semibold text-foreground hover:text-primary"
              >
                {post.phone}
              </a>
              <button
                type="button"
                onClick={() => copyText(post.phone, "Phone number copied.")}
                className="mt-1 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Copy className="size-3.5" aria-hidden="true" />
                Copy number
              </button>
            </div>

            <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
              <span className="text-xs font-semibold text-on-surface-variant">
                Email Address
              </span>
              <a
                href={`mailto:${post.email}`}
                className="text-sm font-semibold break-all text-foreground hover:text-primary"
              >
                {post.email}
              </a>
              <button
                type="button"
                onClick={() => copyText(post.email, "Email address copied.")}
                className="mt-1 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Copy className="size-3.5" aria-hidden="true" />
                Copy email
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <a
              href={`tel:${post.phone.replace(/[^+\d]/g, "")}`}
              className="pulse-btn inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
              Call Donor
            </a>
            <a
              href={`mailto:${post.email}`}
              className={`${secondaryBtn} w-full`}
            >
              <Mail className="size-4 text-primary" aria-hidden="true" />
              Email Donor
            </a>
            <button
              type="button"
              onClick={() =>
                copyText(window.location.href, "Availability post link copied.")
              }
              className={`${secondaryBtn} w-full`}
            >
              <Share2 className="size-4 text-primary" aria-hidden="true" />
              Share Availability Link
            </button>
          </div>

          <div className="flex flex-col gap-1 rounded-xl bg-surface-low p-3.5 text-xs leading-relaxed text-on-surface-variant">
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
