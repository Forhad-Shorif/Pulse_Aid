"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  Droplet,
  FileText,
  Hospital,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  Megaphone,
  PhoneCall,
  RefreshCw,
  Share2,
  ShieldCheck,
  UserRound,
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
import { clearApiQueryCache, useApiQuery } from "@/hooks/useApiQuery";
import { ApiError } from "@/lib/api/client";
import { acceptRequest, getRequestById } from "@/lib/api/Dashboard_Api";
import {
  CAN_RECEIVE_FROM,
  formatCompatibilityGroups,
  isBloodGroup,
} from "@/lib/constants/blood";
import type { BloodRequest } from "@/lib/types/blood-request";
import { authClient } from "@/lib/auth/client";
import { buildRequestAddress } from "@/lib/utils/address";
import { copyToClipboard } from "@/lib/utils/clipboard";
import {
  formatDateValue,
  formatTimeValue,
  getRequestUrgency,
} from "@/lib/utils/date";
import { showToast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";

const primaryBtn =
  "pulse-btn inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold";

const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low";

// Maps normalized request status to the Figma status pill label and tone.
function statusPill(status: string): { label: string; tone: string } {
  if (status === "in_progress") {
    return { label: "In Progress", tone: "bg-info-container text-on-info-container" };
  }
  if (status === "done") {
    return { label: "Completed", tone: "bg-success-container text-on-success-container" };
  }
  if (status === "canceled") {
    return { label: "Canceled", tone: "bg-danger/10 text-danger" };
  }
  return { label: "Pending Donor", tone: "bg-warning-container text-on-warning-container" };
}

// Extracts a requested unit count from the free-text medical note when present,
// falling back to an honest hospital-advised label instead of inventing a number.
function requestedUnits(message: string): string {
  const match = /(\d+)\s*units?/i.exec(message);
  if (!match) return "As advised by hospital";
  const count = Number(match[1]);
  return `${count} ${count === 1 ? "Unit" : "Units"}`;
}

function locationLine(request: BloodRequest): string {
  return (
    [request.district, request.upazila].filter(Boolean).join(", ") ||
    "Location not shared"
  );
}

function DetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading blood request details"
      className="grid animate-pulse grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface-lowest p-6 md:p-8 lg:col-span-8">
        <div className="flex items-center gap-4">
          <span className="size-16 rounded-xl bg-surface-container" />
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-3 w-24 rounded bg-surface-low" />
            <span className="h-6 w-2/3 rounded bg-surface-container" />
            <span className="h-3 w-1/2 rounded bg-surface-low" />
          </div>
        </div>
        <span className="h-24 rounded-xl bg-surface-low" />
        <span className="h-20 rounded-xl bg-surface-low" />
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-6 lg:col-span-4">
        <span className="h-4 w-1/2 rounded bg-surface-container" />
        <span className="h-10 rounded-xl bg-surface-low" />
        <span className="h-16 rounded-xl bg-surface-low" />
        <span className="h-11 rounded-xl bg-surface-container" />
      </div>
    </div>
  );
}

// What: public detail view for one pending/active blood request.
// Why: lets donors read safe hospital details, copy emergency post text, and
// confirm a donation pledge from a single verified link.
// How: loads `/requests/:id` through the shared query hook; confirmation posts
// to `/requests/:id/accept`, then refreshes the detail and clears cached lists.
export function RequestDetailView({ requestId }: { requestId: string }) {
  const query = useApiQuery(`public:request:${requestId}`, (signal) =>
    getRequestById(requestId, signal),
  );
  const { data: session } = authClient.useSession();
  const [isConfirming, setIsConfirming] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const request = query.data;
  const sessionUser = session?.user as
    | { name?: string | null; email?: string | null }
    | undefined;
  const donorName = sessionUser?.name?.trim() ?? "";
  const donorEmail = sessionUser?.email?.trim() ?? "";
  const isSignedIn = Boolean(sessionUser);

  async function copyText(text: string, successMessage: string) {
    if (!text.trim()) {
      showToast.error("Nothing available to copy yet.");
      return;
    }
    const copied = await copyToClipboard(text);
    if (copied) showToast.success(successMessage);
    else showToast.error("Could not copy. Please copy it manually.");
  }

  // Builds a share-ready emergency post from the verified request fields.
  function emergencyPostText(request: BloodRequest): string {
    return [
      `URGENT BLOOD NEEDED (${request.bloodGroup || "Any group"})`,
      `Patient: ${request.recipientName || "Blood request"} (${requestedUnits(request.requestMessage)})`,
      `Hospital: ${request.hospitalName || "Hospital not specified"}, ${locationLine(request)}`,
      `Date & Time: ${formatDateValue(request.donationDate)} • ${formatTimeValue(request.donationTime)}`,
      `Contact: ${request.requesterName || "Requester"} (Verified via PulseAid)`,
      "Please share or respond if you can help!",
    ].join("\n");
  }

  // Sends the real accept request; conflicts mean another donor won the race
  // or the request changed, so the page refreshes to the authoritative state.
  async function handleConfirmDonation() {
    if (!request || isConfirming) return;
    setIsConfirming(true);
    try {
      await acceptRequest(request.id);
      clearApiQueryCache();
      setModalOpen(false);
      query.refetch();
      showToast.success("Donation confirmed. Check My Donations for details.");
    } catch (caught) {
      const message =
        caught instanceof ApiError
          ? caught.message
          : "Could not confirm the donation. Please try again.";
      showToast.error(message);
      if (caught instanceof ApiError && (caught.status === 409 || caught.status === 404)) {
        clearApiQueryCache();
        setModalOpen(false);
        query.refetch();
      }
    } finally {
      setIsConfirming(false);
    }
  }

  if (query.isLoading && !request) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <Link
          href="/donation-requests"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Pending Requests
        </Link>
        <DetailSkeleton />
      </section>
    );
  }

  if (query.error && !request) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border border-danger/25 bg-surface-lowest px-6 py-12 text-center"
        >
          <span className="grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
            <AlertCircle className="size-6" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h1 className="font-heading text-xl font-bold text-foreground">
              Could not load this blood request
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
              {query.error}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={query.refetch} className={primaryBtn}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try Again
            </button>
            <Link href="/donation-requests" className={secondaryBtn}>
              Browse Pending Requests
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!request) return null;

  const urgency = getRequestUrgency(request.donationDate);
  const status = statusPill(request.status);
  const compatibleDonors = isBloodGroup(request.bloodGroup)
    ? formatCompatibilityGroups(CAN_RECEIVE_FROM[request.bloodGroup])
    : "Not specified";
  // Deduplicated copy text: fullAddress often already contains the hospital
  // name and location, so the helper avoids repeating those segments.
  const addressText = buildRequestAddress(request);
  const requesterEmail = (request.requesterEmail || "").trim();
  const requesterPhone = (request.requesterPhone || "").trim();
  const isGuestPending = !isSignedIn && request.status === "pending";

  const isDonatingInProgress = request.status === "in_progress";
  const isDone = request.status === "done";
  const isCanceled = request.status === "canceled";
  const canConfirm = isSignedIn && request.status === "pending";

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-12">
      {/* Contextual breadcrumb + status chips */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Pending Requests
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
              urgency.tone === "urgent"
                ? "bg-danger/10 text-danger"
                : urgency.tone === "soon"
                  ? "bg-warning-container text-on-warning-container"
                  : "bg-surface-container text-on-surface-variant",
            )}
          >
            {urgency.label}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold",
              status.tone,
            )}
          >
            {status.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left editorial detail card */}
        <article className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 md:gap-8 md:p-8 lg:col-span-8">
          <header className="flex flex-col gap-4 border-b border-outline-variant pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border border-outline-variant bg-surface-low">
                <span className="font-mono text-xl font-bold text-primary">
                  {request.bloodGroup || "—"}
                </span>
                <span className="text-[10px] font-semibold text-on-surface-variant">
                  Group
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Recipient Patient
                </span>
                <h1 className="truncate font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {request.recipientName || "Blood donation request"}
                </h1>
                <p className="mt-1 inline-flex items-start gap-1.5 text-sm text-on-surface-variant">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    {request.hospitalName || "Hospital not specified"} •{" "}
                    {locationLine(request)}
                  </span>
                </p>
              </div>
            </div>
          </header>

          {/* Assigned donor banner once a pledge is recorded */}
          {isDonatingInProgress && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl bg-info-container p-4 text-on-info-container"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold">Donation Confirmed — Status: In Progress</p>
                <p className="mt-0.5 text-xs opacity-90">
                  Assigned Donor: {request.donorName || "PulseAid donor"}
                  {request.donorEmail ? ` (${request.donorEmail})` : ""}
                </p>
              </div>
            </div>
          )}

          {isDone && (
            <div className="flex items-start gap-3 rounded-xl bg-success-container p-4 text-sm text-on-success-container">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="font-semibold">
                This request has been completed. Thank you to everyone who helped.
              </p>
            </div>
          )}

          {isCanceled && (
            <div className="flex items-start gap-3 rounded-xl bg-danger/10 p-4 text-sm text-danger">
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="font-semibold">
                This request was canceled. Please browse active pending requests instead.
              </p>
            </div>
          )}

          {/* Medical note */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-foreground">
              <FileText className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold">Medical Request Note</h2>
            </div>
            <p className="max-w-prose text-[15px] leading-relaxed text-pretty text-on-surface-variant">
              {request.requestMessage ||
                "No additional medical note was shared. Contact the requester or hospital blood bank for details."}
            </p>
          </div>

          {/* Hospital + requester grid */}
          <div className="grid grid-cols-1 gap-6 border-t border-outline-variant pt-6 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
                  <Hospital className="size-4 text-primary" aria-hidden="true" />
                  Hospital &amp; Full Address
                </div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  {request.hospitalName || "Hospital not specified"}
                </h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {request.fullAddress || "Full address not shared."}
                </p>
                <p className="text-xs text-on-surface-variant">
                  District: {request.district || "—"} • Upazila: {request.upazila || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(addressText, "Hospital address copied")}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/50"
              >
                <Copy className="size-4 text-primary" aria-hidden="true" />
                Copy Address
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
                  <UserRound className="size-4 text-primary" aria-hidden="true" />
                  Requested By
                </div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  {request.requesterName || "Verified requester"}
                </h3>
                {requesterEmail ? (
                  <a
                    href={`mailto:${requesterEmail}`}
                    className="inline-flex w-fit items-center gap-1.5 font-mono text-xs break-all text-primary hover:underline"
                  >
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    {requesterEmail}
                  </a>
                ) : (
                  <p className="font-mono text-xs text-on-surface-variant">
                    Email not shared
                  </p>
                )}
                {requesterPhone ? (
                  <a
                    href={`tel:${requesterPhone.replace(/[^+\d]/g, "")}`}
                    className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-primary hover:underline"
                  >
                    <PhoneCall className="size-3.5 shrink-0" aria-hidden="true" />
                    {requesterPhone}
                  </a>
                ) : (
                  <p className="font-mono text-xs text-on-surface-variant">
                    Phone not shared
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
                <ShieldCheck className="size-4 text-success" aria-hidden="true" />
                Verified PulseAid Requester
              </div>
            </div>
          </div>

          {/* Request progress timeline */}
          <div className="flex flex-col gap-4 border-t border-outline-variant pt-6">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Request Progress
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <div className="h-1.5 rounded-full bg-success" />
                <span className="text-sm font-semibold text-foreground">1. Requested</span>
                <span className="text-xs text-on-surface-variant">Verified</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div
                  className={cn(
                    "h-1.5 rounded-full",
                    isDone
                      ? "bg-success"
                      : isCanceled
                        ? "bg-danger"
                        : isDonatingInProgress
                          ? "bg-info"
                          : "bg-warning",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-semibold",
                    isCanceled ? "text-danger" : "text-foreground",
                  )}
                >
                  {isDonatingInProgress
                    ? "2. In Progress"
                    : isCanceled
                      ? "2. Canceled"
                      : "2. Awaiting Donor"}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {isDonatingInProgress
                    ? "Donor assigned"
                    : isDone
                      ? "Donor completed"
                      : isCanceled
                        ? "Request closed"
                        : "Current stage"}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div
                  className={cn(
                    "h-1.5 rounded-full",
                    isDone ? "bg-success" : "bg-surface-container-high",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-semibold",
                    isDone ? "text-foreground" : "text-on-surface-variant",
                  )}
                >
                  3. Completed
                </span>
                <span className="text-xs text-on-surface-variant">After donation</span>
              </div>
            </div>
          </div>
        </article>

        {/* Right sticky action card */}
        <aside className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
          <div className="flex flex-col gap-1 border-b border-outline-variant pb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Scheduled Donation
            </span>
            <p className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatDateValue(request.donationDate)}
            </p>
            <p className="inline-flex items-center gap-1.5 font-mono text-base font-semibold text-primary tabular-nums">
              <CalendarClock className="size-4" aria-hidden="true" />
              {formatTimeValue(request.donationTime)}
            </p>
          </div>

          <dl className="flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Compatible Donors</dt>
              <dd className="text-right font-mono text-xs font-semibold text-foreground">
                {compatibleDonors}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Units Needed</dt>
              <dd className="font-mono text-xs font-semibold text-foreground">
                {requestedUnits(request.requestMessage)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Location</dt>
              <dd className="text-right text-xs font-semibold text-foreground">
                {locationLine(request)}
              </dd>
            </div>
          </dl>

          {isGuestPending ? (
            <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-low p-3.5">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-foreground">
                  Want to donate? Contact directly
                </span>
                <span className="text-xs leading-relaxed text-on-surface-variant">
                  Confirming a donation saves it to a PulseAid donor account, so
                  guests cannot donate from the site. Contact the requester using
                  these details, or log in as a donor.
                </span>
              </div>
              <div className="flex flex-col gap-2 text-xs text-on-surface-variant">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-start gap-1.5 leading-relaxed">
                    <MapPin
                      className="mt-0.5 size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{addressText || "Address not shared"}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(addressText, "Hospital address copied")
                    }
                    aria-label="Copy hospital address"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2 py-1 font-semibold text-foreground transition-colors hover:border-primary/40"
                  >
                    <Copy className="size-3" aria-hidden="true" />
                    Copy
                  </button>
                </div>
                {requesterEmail ? (
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${requesterEmail}`}
                      className="inline-flex min-w-0 items-center gap-1.5 font-mono break-all text-primary hover:underline"
                    >
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      {requesterEmail}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(requesterEmail, "Requester email copied")
                      }
                      aria-label="Copy requester email"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2 py-1 font-semibold text-foreground transition-colors hover:border-primary/40"
                    >
                      <Copy className="size-3" aria-hidden="true" />
                      Copy
                    </button>
                  </div>
                ) : null}
                {requesterPhone ? (
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${requesterPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex min-w-0 items-center gap-1.5 font-mono text-primary hover:underline"
                    >
                      <PhoneCall
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      {requesterPhone}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(requesterPhone, "Requester phone copied")
                      }
                      aria-label="Copy requester phone"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-outline-variant bg-surface-lowest px-2 py-1 font-semibold text-foreground transition-colors hover:border-primary/40"
                    >
                      <Copy className="size-3" aria-hidden="true" />
                      Copy
                    </button>
                  </div>
                ) : null}
                {!requesterEmail && !requesterPhone ? (
                  <span className="leading-relaxed">
                    Phone and email were not shared. Use the hospital address
                    above.
                  </span>
                ) : null}
              </div>
            </div>
          ) : isSignedIn && request.status === "pending" ? (
            <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5">
              <span className="text-xs font-semibold text-foreground">
                Before you confirm
              </span>
              <span className="text-xs leading-relaxed text-on-surface-variant">
                Ensure you have not donated in the last 90 days and can reach the
                hospital on time.
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5">
            {isGuestPending ? (
              <Link href="/login" className={cn(primaryBtn, "w-full")}>
                <LogIn className="size-4" aria-hidden="true" />
                Log in to Donate
              </Link>
            ) : (
              <button
                type="button"
                disabled={
                  isDonatingInProgress || isDone || isCanceled || !isSignedIn
                }
                onClick={() => {
                  if (isSignedIn) setModalOpen(true);
                }}
                className={cn(primaryBtn, "w-full")}
              >
                {isDonatingInProgress ? (
                  <>
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Donation Confirmed
                  </>
                ) : isDone ? (
                  <>
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Request Completed
                  </>
                ) : isCanceled ? (
                  <>
                    <AlertCircle className="size-4" aria-hidden="true" />
                    Request Canceled
                  </>
                ) : (
                  <>
                    <Droplet className="size-4" fill="currentColor" aria-hidden="true" />
                    Donate Blood
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                copyText(
                  emergencyPostText(request),
                  "Emergency post copied for WhatsApp or Facebook",
                )
              }
              className={cn(secondaryBtn, "w-full")}
            >
              <Megaphone className="size-4 text-primary" aria-hidden="true" />
              Copy Emergency Post
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(window.location.href, "Request link copied to share")
              }
              className={cn(secondaryBtn, "w-full")}
            >
              <Share2 className="size-4 text-primary" aria-hidden="true" />
              Share Request Link
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
            <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Donation confirmations are saved to your PulseAid donor account.
            Guests can contact the requester directly using the details above.
            Final donation always requires hospital blood-bank screening.
          </p>
        </aside>
      </div>

      {/* Confirm donation dialog */}
      <Dialog
        open={modalOpen && isSignedIn}
        onOpenChange={(open) => {
          if (isSignedIn) setModalOpen(open);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-md gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
        >
          <DialogHeader className="gap-1 border-b border-outline-variant p-5">
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Confirm blood donation
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
              {request.recipientName || "The patient"} at{" "}
              {request.hospitalName || "the hospital"} needs{" "}
              {request.bloodGroup || "a compatible"} blood on{" "}
              {formatDateValue(request.donationDate)} at{" "}
              {formatTimeValue(request.donationTime)}.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 p-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Donor Name (Read Only)
              </span>
              <input
                type="text"
                readOnly
                value={donorName}
                placeholder="Name not set on profile"
                className="h-11 w-full cursor-not-allowed rounded-xl border border-outline-variant bg-surface-low px-3.5 text-sm text-on-surface-variant outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Donor Email (Read Only)
              </span>
              <input
                type="text"
                readOnly
                value={donorEmail}
                placeholder="Email not set on profile"
                className="h-11 w-full cursor-not-allowed rounded-xl border border-outline-variant bg-surface-low px-3.5 font-mono text-sm text-on-surface-variant outline-none"
              />
            </label>

            <p className="text-[11px] leading-relaxed text-on-surface-variant">
              By confirming you agree to reach the hospital on schedule and
              follow blood-bank screening. You must not have donated in the last
              90 days.
            </p>
          </div>

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2.5 rounded-none border-t border-outline-variant bg-surface-low px-5 py-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={secondaryBtn}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDonation}
              disabled={!canConfirm || isConfirming}
              className={primaryBtn}
            >
              {isConfirming ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Confirming...
                </>
              ) : (
                <>
                  <Droplet className="size-4" fill="currentColor" aria-hidden="true" />
                  Confirm Donation
                </>
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
