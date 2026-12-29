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
  "pulse-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold sm:gap-2 sm:px-5 sm:py-3 sm:text-sm";

const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm";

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

// Builds one copy-ready contact block combining requester name, email,
// phone and the hospital address so a single copy action shares everything.
function buildContactText(
  request: BloodRequest,
  addressText: string,
  email: string,
  phone: string,
): string {
  return [
    `Requested By: ${request.requesterName || "Verified requester"}`,
    `Email: ${email || "Not shared"}`,
    `Phone: ${phone || "Not shared"}`,
    `Hospital Address: ${addressText || request.hospitalName || "Not shared"}`,
  ].join("\n");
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
      className="grid animate-pulse grid-cols-1 gap-3.5 sm:gap-6 lg:grid-cols-12"
    >
      <div className="order-2 flex flex-col gap-3.5 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:gap-5 sm:rounded-2xl sm:p-6 md:p-8 lg:order-none lg:col-span-8">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="size-12 rounded-lg bg-surface-container sm:size-16 sm:rounded-xl" />
          <div className="flex flex-1 flex-col gap-1.5 sm:gap-2">
            <span className="h-2.5 w-20 rounded bg-surface-low sm:h-3 sm:w-24" />
            <span className="h-5 w-2/3 rounded bg-surface-container sm:h-6" />
            <span className="h-2.5 w-1/2 rounded bg-surface-low sm:h-3" />
          </div>
        </div>
        <span className="h-16 rounded-lg bg-surface-low sm:h-24 sm:rounded-xl" />
        <span className="h-14 rounded-lg bg-surface-low sm:h-20 sm:rounded-xl" />
      </div>
      <div className="order-1 flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:gap-4 sm:rounded-2xl sm:p-6 lg:order-none lg:col-span-4">
        <span className="h-3 w-1/2 rounded bg-surface-container sm:h-4" />
        <span className="h-8 rounded-lg bg-surface-low sm:h-10 sm:rounded-xl" />
        <span className="h-12 rounded-lg bg-surface-low sm:h-16 sm:rounded-xl" />
        <span className="h-9 rounded-lg bg-surface-container sm:h-11 sm:rounded-xl" />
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
      <section className="mx-auto w-full max-w-7xl px-4 py-5 pb-12 sm:px-6 sm:py-8 sm:pb-20 md:py-12">
        <Link
          href="/donation-requests"
          className="mb-3.5 inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-primary sm:mb-6 sm:gap-1.5 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 sm:size-4" aria-hidden="true" />
          Back to Pending Requests
        </Link>
        <DetailSkeleton />
      </section>
    );
  }

  if (query.error && !request) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-8 pb-12 sm:px-6 sm:py-12 sm:pb-20 md:py-16">
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-xl border border-danger/25 bg-surface-lowest px-4 py-8 text-center sm:gap-4 sm:rounded-2xl sm:px-6 sm:py-12"
        >
          <span className="grid size-10 place-items-center rounded-full bg-danger/10 text-danger sm:size-12">
            <AlertCircle className="size-5 sm:size-6" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h1 className="font-heading text-lg font-bold text-foreground sm:text-xl">
              Could not load this blood request
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant sm:mt-1.5 sm:text-sm">
              {query.error}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <button type="button" onClick={query.refetch} className={primaryBtn}>
              <RefreshCw className="size-3.5 sm:size-4" aria-hidden="true" />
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
    <section className="mx-auto w-full max-w-7xl px-4 py-5 pb-12 sm:px-6 sm:py-8 sm:pb-20 md:py-12">
      {/* Contextual breadcrumb + status chips */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 sm:mb-6 sm:gap-4">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:gap-1.5 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 sm:size-4" aria-hidden="true" />
          Back to Pending Requests
        </Link>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold sm:px-3 sm:py-1 sm:text-xs",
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
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold sm:gap-1.5 sm:px-3.5 sm:py-1 sm:text-xs",
              status.tone,
            )}
          >
            {status.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-6 lg:grid-cols-12">
        {/* Left editorial detail card */}
        <article className="order-2 flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-6 sm:rounded-2xl sm:p-5 md:gap-8 md:p-8 lg:order-none lg:col-span-8">
          <header className="flex items-center justify-between gap-3 border-b border-outline-variant pb-4 sm:gap-4 sm:pb-6">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-4">
              <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg border border-outline-variant bg-surface-low sm:size-16 sm:rounded-xl">
                <span className="font-mono text-sm font-bold text-primary sm:text-xl">
                  {request.bloodGroup || "—"}
                </span>
                <span className="text-[9px] font-semibold text-on-surface-variant sm:text-[10px]">
                  Group
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold text-on-surface-variant sm:text-xs">
                  Recipient Patient
                </span>
                <h1 className="truncate font-heading text-lg font-bold tracking-tight text-foreground sm:text-3xl">
                  {request.recipientName || "Blood donation request"}
                </h1>
                <p className="mt-0.5 inline-flex items-start gap-1 text-[11px] text-on-surface-variant sm:mt-1 sm:gap-1.5 sm:text-sm">
                  <MapPin className="mt-0.5 size-3 shrink-0 text-primary sm:size-4" aria-hidden="true" />
                  <span className="line-clamp-2">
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
              className="flex items-start gap-2 rounded-lg bg-info-container p-3 text-on-info-container sm:gap-3 sm:rounded-xl sm:p-4"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 sm:size-5" aria-hidden="true" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold">Donation Confirmed — Status: In Progress</p>
                <p className="mt-0.5 text-[11px] opacity-90 sm:text-xs">
                  Assigned Donor: {request.donorName || "PulseAid donor"}
                  {request.donorEmail ? ` (${request.donorEmail})` : ""}
                </p>
              </div>
            </div>
          )}

          {isDone && (
            <div className="flex items-start gap-2 rounded-lg bg-success-container p-3 text-xs text-on-success-container sm:gap-3 sm:rounded-xl sm:p-4 sm:text-sm">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 sm:size-5" aria-hidden="true" />
              <p className="font-semibold">
                This request has been completed. Thank you to everyone who helped.
              </p>
            </div>
          )}

          {isCanceled && (
            <div className="flex items-start gap-2 rounded-lg bg-danger/10 p-3 text-xs text-danger sm:gap-3 sm:rounded-xl sm:p-4 sm:text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 sm:size-5" aria-hidden="true" />
              <p className="font-semibold">
                This request was canceled. Please browse active pending requests instead.
              </p>
            </div>
          )}

          {/* Medical note */}
          <div className="flex flex-col gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 text-foreground sm:gap-2">
              <FileText className="size-4 text-primary sm:size-5" aria-hidden="true" />
              <h2 className="font-heading text-sm font-bold sm:text-lg">Medical Request Note</h2>
            </div>
            <p className="max-w-prose text-[13px] leading-relaxed text-pretty text-on-surface-variant sm:text-[15px]">
              {request.requestMessage ||
                "No additional medical note was shared. Contact the requester or hospital blood bank for details."}
            </p>
          </div>

          {/* Hospital + requester grid */}
          <div className="grid grid-cols-1 gap-4 border-t border-outline-variant pt-4 sm:gap-6 sm:pt-6 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col justify-between gap-3 sm:gap-4">
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-on-surface-variant sm:gap-2 sm:text-xs">
                  <Hospital className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
                  Hospital &amp; Full Address
                </div>
                <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                  {request.hospitalName || "Hospital not specified"}
                </h3>
                <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                  {request.fullAddress || "Full address not shared."}
                </p>
                <p className="text-[11px] text-on-surface-variant sm:text-xs">
                  District: {request.district || "—"} • Upazila: {request.upazila || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(addressText, "Hospital address copied")}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 sm:px-3.5 sm:py-2 sm:text-sm"
              >
                <Copy className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
                Copy Address
              </button>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:gap-4">
              <div className="flex flex-col gap-2.5 sm:gap-3">
                <div className="flex flex-col gap-1 sm:gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-on-surface-variant sm:gap-2 sm:text-xs">
                    <UserRound className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
                    Requested By
                  </div>
                  <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                    {request.requesterName || "Verified requester"}
                  </h3>
                  {requesterEmail ? (
                    <a
                      href={`mailto:${requesterEmail}`}
                      className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] break-all text-primary hover:underline sm:text-xs"
                    >
                      <Mail className="size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
                      {requesterEmail}
                    </a>
                  ) : (
                    <p className="font-mono text-[11px] text-on-surface-variant sm:text-xs">
                      Email not shared
                    </p>
                  )}
                  {requesterPhone ? (
                    <a
                      href={`tel:${requesterPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] text-primary hover:underline sm:text-xs"
                    >
                      <PhoneCall className="size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
                      {requesterPhone}
                    </a>
                  ) : (
                    <p className="font-mono text-[11px] text-on-surface-variant sm:text-xs">
                      Phone not shared
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      buildContactText(
                        request,
                        addressText,
                        requesterEmail,
                        requesterPhone,
                      ),
                      "Requester contact details copied",
                    )
                  }
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 sm:px-3.5 sm:py-2 sm:text-sm"
                >
                  <Copy className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
                  Copy Contact
                </button>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-on-surface-variant sm:gap-2 sm:text-xs">
                <ShieldCheck className="size-3.5 text-success sm:size-4" aria-hidden="true" />
                Verified PulseAid Requester
              </div>
            </div>
          </div>

          {/* Request progress timeline */}
          <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-4 sm:gap-4 sm:pt-6">
            <h2 className="font-heading text-sm font-bold text-foreground sm:text-lg">
              Request Progress
            </h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <div className="h-1 rounded-full bg-success sm:h-1.5" />
                <span className="text-[10px] font-semibold text-foreground sm:text-sm">1. Requested</span>
                <span className="text-[9px] text-on-surface-variant sm:text-xs">Verified</span>
              </div>
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <div
                  className={cn(
                    "h-1 rounded-full sm:h-1.5",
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
                    "text-[10px] font-semibold sm:text-sm",
                    isCanceled ? "text-danger" : "text-foreground",
                  )}
                >
                  {isDonatingInProgress
                    ? "2. In Progress"
                    : isCanceled
                      ? "2. Canceled"
                      : "2. Awaiting Donor"}
                </span>
                <span className="text-[9px] text-on-surface-variant sm:text-xs">
                  {isDonatingInProgress
                    ? "Donor assigned"
                    : isDone
                      ? "Donor completed"
                      : isCanceled
                        ? "Request closed"
                        : "Current stage"}
                </span>
              </div>
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <div
                  className={cn(
                    "h-1 rounded-full sm:h-1.5",
                    isDone ? "bg-success" : "bg-surface-container-high",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] font-semibold sm:text-sm",
                    isDone ? "text-foreground" : "text-on-surface-variant",
                  )}
                >
                  3. Completed
                </span>
                <span className="text-[9px] text-on-surface-variant sm:text-xs">After donation</span>
              </div>
            </div>
          </div>
        </article>

        {/* Right sticky action card (shown first on mobile for quick action) */}
        <aside className="order-1 flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-5 sm:rounded-2xl sm:p-5 md:p-6 lg:sticky lg:top-24 lg:order-none lg:col-span-4">
          <div className="flex flex-col gap-0.5 border-b border-outline-variant pb-2.5 sm:gap-1 sm:pb-4">
            <span className="text-[11px] font-semibold text-on-surface-variant sm:text-xs">
              Scheduled Donation
            </span>
            <p className="font-mono text-xl font-bold text-foreground tabular-nums sm:text-2xl">
              {formatDateValue(request.donationDate)}
            </p>
            <p className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-primary tabular-nums sm:text-base">
              <CalendarClock className="size-3.5 sm:size-4" aria-hidden="true" />
              {formatTimeValue(request.donationTime)}
            </p>
          </div>

          <dl className="flex flex-col gap-1.5 text-xs sm:gap-2.5 sm:text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Compatible Donors</dt>
              <dd className="text-right font-mono text-[11px] font-semibold text-foreground sm:text-xs">
                {compatibleDonors}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Units Needed</dt>
              <dd className="font-mono text-[11px] font-semibold text-foreground sm:text-xs">
                {requestedUnits(request.requestMessage)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Location</dt>
              <dd className="text-right text-[11px] font-semibold text-foreground sm:text-xs">
                {locationLine(request)}
              </dd>
            </div>
          </dl>

          {isGuestPending ? (
            <div className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:gap-3 sm:rounded-xl sm:p-3.5">
              <div className="flex flex-col gap-0.5 sm:gap-1">
                <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                  Want to donate? Contact directly
                </span>
                <span className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                  Confirming a donation saves it to a PulseAid donor account, so
                  guests cannot donate from the site. Contact the requester using
                  these details, or log in as a donor.
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                <MapPin
                  className="mt-0.5 size-3 shrink-0 text-primary sm:size-3.5"
                  aria-hidden="true"
                />
                <span>{addressText || "Address not shared"}</span>
              </div>
            </div>
          ) : isSignedIn && request.status === "pending" ? (
            <div className="flex flex-col gap-0.5 rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:gap-1 sm:rounded-xl sm:p-3.5">
              <span className="text-[11px] font-semibold text-foreground sm:text-xs">
                Before you confirm
              </span>
              <span className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                Ensure you have not donated in the last 90 days and can reach the
                hospital on time.
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:gap-2.5">
            {isGuestPending ? (
              <Link href="/login" className={cn(primaryBtn, "w-full")}>
                <LogIn className="size-3.5 sm:size-4" aria-hidden="true" />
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
                    <CheckCircle2 className="size-3.5 sm:size-4" aria-hidden="true" />
                    Donation Confirmed
                  </>
                ) : isDone ? (
                  <>
                    <CheckCircle2 className="size-3.5 sm:size-4" aria-hidden="true" />
                    Request Completed
                  </>
                ) : isCanceled ? (
                  <>
                    <AlertCircle className="size-3.5 sm:size-4" aria-hidden="true" />
                    Request Canceled
                  </>
                ) : (
                  <>
                    <Droplet className="size-3.5 sm:size-4" fill="currentColor" aria-hidden="true" />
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
              <Megaphone className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Copy Emergency Post
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(window.location.href, "Request link copied to share")
              }
              className={cn(secondaryBtn, "w-full")}
            >
              <Share2 className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Share Request Link
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-on-surface-variant sm:text-[11px]">
            <Clock className="mt-0.5 size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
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
