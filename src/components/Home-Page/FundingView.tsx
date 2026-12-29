"use client";

import {
  BadgeCheck,
  CheckCircle2,
  HandCoins,
  ImagePlus,
  Loader2,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import {
  createFundingCheckout,
  getRecentFundings,
  uploadFundingImage,
} from "@/features/funding/api";
import {
  DEFAULT_FUNDING_GATEWAY,
  FUNDING_GATEWAYS,
  getFundingProvider,
} from "@/features/funding/providers";
import type { FundingGatewayFilter } from "@/features/funding/types";
import { authClient } from "@/lib/auth/client";
import type { ContributionRecord, PaymentGateway } from "@/lib/types/funding";
import { cn } from "@/lib/utils";
import { formatDateValue } from "@/lib/utils/date";
import { showToast } from "@/lib/utils/toast";

const QUICK_AMOUNTS = [500, 1000, 2500, 5000] as const;
const MIN_AMOUNT = 100;
const MAX_AMOUNT = 1_000_000;
// Guest photos stay small (512 KB) so mobile uploads remain fast; the
// backend enforces the same byte cap and MIME signature checks.
const MAX_IMAGE_BYTES = 512 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const IMPACT_ITEMS = [
  {
    icon: Snowflake,
    iconClass: "text-primary",
    title: "Cold-Chain & Screening Kits",
    description: "Safe storage and rapid cross-matching",
  },
  {
    icon: Truck,
    iconClass: "text-info",
    title: "Emergency Hospital Transport",
    description: "Urgent blood unit delivery across districts",
  },
  {
    icon: Megaphone,
    iconClass: "text-success",
    title: "District Blood Camps",
    description: "Community donor drives and awareness",
  },
] as const;

const inputClass =
  "h-11 w-full rounded-xl border border-outline-variant bg-surface-lowest px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-60";

// Converts backend lowercase gateway keys into the Figma display labels.
function toDisplayGateway(gateway: "sslcommerz" | "stripe"): PaymentGateway {
  return gateway === "stripe" ? "Stripe" : "SSLCommerz";
}

// Formats the selected guest photo size for the preview row.
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}

// Renders the uploaded photo when available and falls back to initials if the
// remote image is missing or fails to load.
function DonorAvatar({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) {
    return <InitialsAvatar name={name} size="sm" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-8 shrink-0 rounded-full border border-outline-variant object-cover"
    />
  );
}

// What: public funding page with impact breakdown and verified contribution ledger.
// Why: lets community members support blood logistics through SSLCommerz or
// Stripe while keeping totals private and the ledger public-safe.
// How: loads real verified contributions with a gateway filter; the Give Fund
// dialog resolves account details on the backend for signed-in users and
// collects guest details + optional 512 KB photo for guests before redirecting
// to the selected provider's hosted checkout page.
export function FundingView() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const sessionUser = session?.user as
    | { name?: string | null; email?: string | null }
    | undefined;
  const isSignedIn = Boolean(sessionUser);

  const [contributions, setContributions] = useState<ContributionRecord[]>([]);
  const [filter, setFilter] = useState<FundingGatewayFilter>("all");
  const [ledgerLoading, setLedgerLoading] = useState(true);
  const [ledgerError, setLedgerError] = useState<string | null>(null);
  const [ledgerReloadKey, setLedgerReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [gateway, setGateway] = useState<PaymentGateway>(
    DEFAULT_FUNDING_GATEWAY,
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const returnHandledRef = useRef(false);

  // Loads the verified public ledger whenever the gateway filter changes;
  // loading/error flags are set by the filter/retry handlers, not here.
  useEffect(() => {
    let cancelled = false;

    getRecentFundings(filter)
      .then((items) => {
        if (cancelled) return;
        setContributions(
          items.map((item) => ({
            id: item.id,
            donorName: item.donorName,
            donorImage: item.donorImage,
            amount: item.amount,
            gateway: toDisplayGateway(item.gateway),
            date: item.createdAt,
          })),
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLedgerError(
          error instanceof Error
            ? error.message
            : "Could not load contributions. Please try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setLedgerLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter, ledgerReloadKey]);

  // Shows one status toast after SSLCommerz redirects back, then cleans the URL
  // so refreshing the page does not repeat the message.
  useEffect(() => {
    if (returnHandledRef.current) return;

    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get("payment");
    if (!paymentStatus) return;

    returnHandledRef.current = true;
    params.delete("payment");
    params.delete("tran_id");
    const remainingQuery = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${remainingQuery ? `?${remainingQuery}` : ""}`,
    );

    if (paymentStatus === "success") {
      showToast.success(
        "Payment successful! Thank you for supporting PulseAid.",
      );
    } else if (paymentStatus === "failed") {
      showToast.error(
        "Payment could not be completed. Please try again.",
      );
    } else if (paymentStatus === "canceled") {
      showToast.info("Payment was canceled. No amount was charged.");
    }
  }, []);

  // Revokes the local preview URL whenever the selected image changes/closes.
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function handleFilterChange(next: FundingGatewayFilter) {
    if (next === filter) return;
    setFilter(next);
    setLedgerLoading(true);
    setLedgerError(null);
  }

  function retryLedger() {
    setLedgerLoading(true);
    setLedgerError(null);
    setLedgerReloadKey((key) => key + 1);
  }

  function resetImageSelection() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openModal() {
    setAmount("1000");
    setGateway(DEFAULT_FUNDING_GATEWAY);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    resetImageSelection();
    setFormError(null);
    setSubmitting(false);
    setModalOpen(true);
  }

  function handleModalOpenChange(open: boolean) {
    if (submitting) return;
    setModalOpen(open);
    if (!open) {
      setFormError(null);
      resetImageSelection();
    }
  }

  function handleGatewaySelect(next: PaymentGateway) {
    setGateway(next);
    setFormError(null);
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFormError(null);

    if (!file) {
      resetImageSelection();
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      resetImageSelection();
      setFormError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      resetImageSelection();
      setFormError("Image must be 512 KB or smaller.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || sessionLoading) return;
    setFormError(null);

    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount < MIN_AMOUNT) {
      setFormError(`Please enter a whole amount of at least ৳${MIN_AMOUNT}.`);
      return;
    }
    if (parsedAmount > MAX_AMOUNT) {
      setFormError(
        `Please enter an amount of ৳${MAX_AMOUNT.toLocaleString("en-US")} or less.`,
      );
      return;
    }

    // Signed-in users send no guest fields; the backend resolves their data.
    const guestDetails = !isSignedIn
      ? {
          name: guestName.trim(),
          email: guestEmail.trim().toLowerCase(),
          phone: guestPhone.trim() || undefined,
        }
      : undefined;

    if (guestDetails) {
      if (guestDetails.name.length < 2) {
        setFormError("Please enter your full name.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestDetails.email)) {
        setFormError("Please enter a valid email address.");
        return;
      }
      if (
        guestDetails.phone &&
        !/^[+\d][\d\s-]{5,19}$/.test(guestDetails.phone)
      ) {
        setFormError(
          "Please enter a valid phone number or leave it blank.",
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      let imageUrl: string | undefined;
      if (guestDetails && imageFile) {
        try {
          imageUrl = await uploadFundingImage(imageFile);
        } catch {
          // Photo is optional; never block payment because upload failed.
          showToast.warning(
            "Photo upload failed. Continuing without your photo.",
            { id: "funding-image-upload" },
          );
        }
      }

      const provider = getFundingProvider(gateway);
      const checkout = await createFundingCheckout({
        amount: parsedAmount,
        gateway: provider.key,
        ...(guestDetails
          ? {
              guest: {
                ...guestDetails,
                ...(imageUrl ? { image: imageUrl } : {}),
              },
            }
          : {}),
      });

      showToast.info(provider.redirectMessage, {
        id: "funding-redirect",
      });
      window.location.assign(checkout.checkoutUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not start the payment. Please try again.";
      setFormError(message);
      showToast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 pb-12 sm:px-6 sm:py-8 sm:pb-16 md:py-10 md:pb-24">
      <div className="flex flex-col gap-4 sm:gap-6 md:gap-8">
        {/* Hero + impact card */}
        <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-5 sm:rounded-2xl sm:p-5 md:gap-6 md:p-8 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-3 sm:gap-4 lg:col-span-7">
            <span className="inline-flex w-fit items-center gap-1 rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 text-[10px] font-semibold text-primary sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs">
              <HandCoins className="size-3.5 sm:size-4" aria-hidden="true" />
              Community Support
            </span>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl sm:leading-tight md:text-4xl">
              Support emergency blood logistics
            </h1>
            <p className="max-w-prose text-[13px] leading-relaxed text-on-surface-variant sm:text-sm md:text-base">
              Every contribution directly supports temperature-controlled blood
              transport, rapid screening kits, and voluntary blood donation
              camps across Bangladesh.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5 sm:gap-4 sm:pt-1">
              <button
                type="button"
                onClick={openModal}
                className="pulse-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
              >
                <HandCoins className="size-3.5 sm:size-4" aria-hidden="true" />
                Give Fund
              </button>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant sm:gap-2 sm:text-xs md:text-sm">
                <ShieldCheck className="size-3.5 text-success sm:size-4" aria-hidden="true" />
                Secured via SSLCommerz &amp; Stripe
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-3.5 sm:rounded-2xl sm:p-5 md:gap-4 md:p-6 lg:col-span-5">
            <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Where your support goes
            </h2>
            <div className="flex flex-col gap-2.5 sm:gap-3.5 md:gap-4">
              {IMPACT_ITEMS.map((item) => (
                <div key={item.title} className="flex items-start gap-2.5 sm:gap-3">
                  <item.icon
                    className={cn("mt-0.5 size-4 shrink-0 sm:size-5", item.iconClass)}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-foreground sm:text-sm">
                      {item.title}
                    </p>
                    <p className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ledger header + gateway filter */}
        <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Recent contributions
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant sm:text-sm">
              Verified donor contributions to PulseAid
            </p>
          </div>
          <select
            value={filter}
            onChange={(event) =>
              handleFilterChange(event.target.value as FundingGatewayFilter)
            }
            aria-label="Filter by payment gateway"
            className="h-9 w-full rounded-lg border border-outline-variant bg-surface-lowest px-2.5 text-xs text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 sm:h-10 sm:w-auto sm:rounded-xl sm:px-3.5 sm:text-sm"
          >
            <option value="all">All Gateways</option>
            <option value="SSLCommerz">SSLCommerz</option>
            <option value="Stripe">Stripe</option>
          </select>
        </div>

        {/* Mobile compact contribution list */}
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest md:hidden">
          {ledgerLoading ? (
            <div className="divide-y divide-outline-variant">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`ledger-mobile-skeleton-${index}`}
                  aria-hidden="true"
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="size-8 animate-pulse rounded-full bg-surface-low" />
                    <span className="h-3 w-24 animate-pulse rounded bg-surface-low" />
                  </div>
                  <span className="h-3.5 w-16 animate-pulse rounded bg-surface-low" />
                </div>
              ))}
            </div>
          ) : ledgerError ? (
            <div className="px-4 py-8 text-center">
              <p className="text-xs text-on-surface-variant">{ledgerError}</p>
              <button
                type="button"
                onClick={retryLedger}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : contributions.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-on-surface-variant">
              {filter === "all"
                ? "No contributions yet. Be the first to support PulseAid."
                : `No ${filter} contributions yet.`}
            </p>
          ) : (
            <div className="divide-y divide-outline-variant">
              {contributions.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <DonorAvatar
                      name={entry.donorName}
                      image={entry.donorImage}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {entry.donorName}
                      </p>
                      <p className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                        {formatDateValue(entry.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      ৳ {entry.amount.toLocaleString("en-US")}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                        entry.gateway === "SSLCommerz"
                          ? "bg-info-container text-on-info-container"
                          : "border border-outline-variant bg-surface-low text-foreground",
                      )}
                    >
                      {entry.gateway}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contributions table (tablet/desktop) */}
        <div className="hidden w-full overflow-x-auto rounded-2xl border border-outline-variant bg-surface-lowest md:block">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-low">
              <tr className="text-[11px] tracking-wide text-on-surface-variant uppercase">
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Donor Name
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Fund Amount
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Gateway
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Funding Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ledgerLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <tr key={`ledger-skeleton-${index}`} aria-hidden="true">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="size-8 animate-pulse rounded-full bg-surface-low" />
                        <span className="h-3.5 w-28 animate-pulse rounded bg-surface-low" />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="block h-3.5 w-20 animate-pulse rounded bg-surface-low" />
                    </td>
                    <td className="px-5 py-4">
                      <span className="block h-5 w-24 animate-pulse rounded-full bg-surface-low" />
                    </td>
                    <td className="px-5 py-4">
                      <span className="block h-3.5 w-24 animate-pulse rounded bg-surface-low" />
                    </td>
                  </tr>
                ))
              ) : ledgerError ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center">
                    <p className="text-sm text-on-surface-variant">
                      {ledgerError}
                    </p>
                    <button
                      type="button"
                      onClick={retryLedger}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-outline-variant px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low"
                    >
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      Try again
                    </button>
                  </td>
                </tr>
              ) : contributions.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-on-surface-variant"
                  >
                    {filter === "all"
                      ? "No contributions yet. Be the first to support PulseAid."
                      : `No ${filter} contributions yet.`}
                  </td>
                </tr>
              ) : (
                contributions.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-surface-low"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <DonorAvatar
                          name={entry.donorName}
                          image={entry.donorImage}
                        />
                        <span className="font-medium text-foreground">
                          {entry.donorName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono font-semibold text-foreground tabular-nums">
                      ৳ {entry.amount.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          entry.gateway === "SSLCommerz"
                            ? "bg-info-container text-on-info-container"
                            : "border border-outline-variant bg-surface-low text-foreground",
                        )}
                      >
                        {entry.gateway}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-on-surface-variant tabular-nums">
                      {formatDateValue(entry.date)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Give Fund dialog */}
      <Dialog open={modalOpen} onOpenChange={handleModalOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[92vh] w-full max-w-md gap-0 overflow-y-auto rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
        >
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-outline-variant p-5">
              <div className="flex flex-col gap-1">
                <DialogTitle className="font-heading text-lg font-bold text-foreground">
                  Contribute to PulseAid
                </DialogTitle>
                <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
                  Choose an amount and pay securely through SSLCommerz or
                  Stripe.
                </DialogDescription>
              </div>
              <button
                type="button"
                onClick={() => handleModalOpenChange(false)}
                disabled={submitting}
                aria-label="Close funding dialog"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </DialogHeader>

            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Quick Amount (BDT)
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {QUICK_AMOUNTS.map((value) => {
                    const active = Number(amount) === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setAmount(String(value));
                          setFormError(null);
                        }}
                        aria-pressed={active}
                        disabled={submitting}
                        className={cn(
                          "rounded-xl border py-2 font-mono text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-outline-variant text-foreground hover:border-primary/50",
                        )}
                      >
                        ৳{value.toLocaleString("en-US")}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Custom Amount (BDT)
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step={1}
                  required
                  disabled={submitting}
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setFormError(null);
                  }}
                  className={`${inputClass} font-mono disabled:cursor-not-allowed disabled:opacity-60`}
                />
              </label>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Payment Gateway
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FUNDING_GATEWAYS.map((option) => {
                    const active = gateway === option;
                    const provider = getFundingProvider(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleGatewaySelect(option)}
                        aria-pressed={active}
                        disabled={submitting}
                        className={cn(
                          "flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                          active
                            ? "border-primary bg-primary/5"
                            : "border-outline-variant hover:border-primary/40",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {option}
                          </span>
                          {active && (
                            <BadgeCheck
                              className="size-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="text-[11px] leading-snug text-on-surface-variant">
                          {provider.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {getFundingProvider(gateway).methods.map((method) => (
                    <span
                      key={method}
                      className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-1 text-[11px] font-medium text-foreground"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>

              {isSignedIn ? (
                <div className="rounded-xl border border-outline-variant bg-surface-low p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <BadgeCheck className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {sessionUser?.name || "PulseAid supporter"}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant">
                        {sessionUser?.email}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-on-surface-variant">
                    Your account details are fetched automatically and recorded
                    with this contribution.
                  </p>
                </div>
              ) : sessionLoading ? (
                <p className="flex items-center gap-2 text-xs text-on-surface-variant">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Checking your account...
                </p>
              ) : (
                <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Guest details
                    </p>
                    <p className="mt-0.5 text-[11px] text-on-surface-variant">
                      Name and email are required so we can record your
                      contribution.
                    </p>
                  </div>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-foreground">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      autoComplete="name"
                      required
                      disabled={submitting}
                      value={guestName}
                      onChange={(event) => {
                        setGuestName(event.target.value);
                        setFormError(null);
                      }}
                      placeholder="e.g., Forhad Shrif"
                      className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-foreground">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      disabled={submitting}
                      value={guestEmail}
                      onChange={(event) => {
                        setGuestEmail(event.target.value);
                        setFormError(null);
                      }}
                      placeholder="forhadshrif@gmail.com"
                      className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-foreground">
                      Phone (optional)
                    </span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      disabled={submitting}
                      value={guestPhone}
                      onChange={(event) => {
                        setGuestPhone(event.target.value);
                        setFormError(null);
                      }}
                      placeholder="+8801XXXXXXXXX"
                      className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
                    />
                  </label>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Photo (optional, max 512 KB)
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                    {imagePreview ? (
                      <div className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-low p-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreview}
                          alt="Selected contribution photo preview"
                          className="size-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-foreground">
                            {imageFile?.name}
                          </p>
                          <p className="text-[11px] text-on-surface-variant">
                            {formatFileSize(imageFile?.size ?? 0)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={resetImageSelection}
                          disabled={submitting}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={submitting}
                        className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-outline-variant bg-surface-lowest px-4 py-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ImagePlus
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />
                        Choose image
                      </button>
                    )}
                    <p className="text-[11px] leading-relaxed text-on-surface-variant">
                      JPG, PNG or WebP up to 512 KB. If upload fails, payment
                      continues without a photo.
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs leading-relaxed text-danger"
                >
                  {formError}
                </p>
              )}

              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
                <BadgeCheck
                  className="mt-0.5 size-3.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                Payment is confirmed only after server-side gateway
                verification.
              </p>
            </div>

            <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2.5 rounded-none border-t border-outline-variant bg-surface-low px-5 py-4">
              <button
                type="button"
                onClick={() => handleModalOpenChange(false)}
                disabled={submitting}
                className={secondaryBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || sessionLoading}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Proceed to Pay
                  </>
                )}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
