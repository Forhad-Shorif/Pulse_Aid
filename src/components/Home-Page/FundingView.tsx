"use client";

import {
  BadgeCheck,
  CheckCircle2,
  HandCoins,
  Megaphone,
  ShieldCheck,
  Snowflake,
  Truck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { INITIAL_CONTRIBUTIONS } from "@/lib/data/public-demo";
import type {
  ContributionRecord,
  PaymentGateway,
} from "@/lib/types/funding";
import { authClient } from "@/lib/auth/client";
import { formatDateValue } from "@/lib/utils/date";
import { showToast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";

const QUICK_AMOUNTS = [500, 1000, 2500, 5000] as const;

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
  "inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-low";

// What: public funding/support page with impact breakdown and contribution ledger.
// Why: lets community members support blood logistics while keeping totals
// private (ledger only) and gateway transparency clear.
// How: gateway filter works locally; the Give Fund dialog validates the amount,
// logs a preview payload, and prepends a local contribution row + toast until
// the payment gateway/backend endpoint is connected.
export function FundingView() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as { name?: string | null } | undefined;

  const [contributions, setContributions] = useState<ContributionRecord[]>(
    () => [...INITIAL_CONTRIBUTIONS],
  );
  const [gatewayFilter, setGatewayFilter] = useState<"all" | PaymentGateway>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [gateway, setGateway] = useState<PaymentGateway>("SSLCommerz");
  const [formError, setFormError] = useState<string | null>(null);

  const visibleContributions = useMemo(
    () =>
      gatewayFilter === "all"
        ? contributions
        : contributions.filter((entry) => entry.gateway === gatewayFilter),
    [contributions, gatewayFilter],
  );

  function openModal() {
    setAmount("1000");
    setGateway("SSLCommerz");
    setFormError(null);
    setModalOpen(true);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < 100) {
      setFormError("Please enter a valid amount of at least ৳100.");
      return;
    }
    const rounded = Math.round(parsed);

    const donorName = sessionUser?.name?.trim() || "PulseAid supporter";
    const payload = {
      event: "funding_contribution_preview",
      donorName,
      amount: rounded,
      gateway,
      createdAt: new Date().toISOString(),
    };
    console.log("[PulseAid] Funding contribution preview", payload);

    setContributions((previous) => [
      {
        id: `fd-local-${Date.now()}`,
        donorName,
        amount: rounded,
        gateway,
        date: payload.createdAt,
      },
      ...previous,
    ]);
    setModalOpen(false);
    showToast.success("Thank you! Your contribution has been recorded.");
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 pb-24 sm:px-6 md:py-12">
      <div className="flex flex-col gap-8">
        {/* Hero + impact card */}
        <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 md:p-8 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-low px-3 py-1 text-xs font-semibold text-primary">
              <HandCoins className="size-4" aria-hidden="true" />
              Community Support
            </span>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
              Support emergency blood logistics
            </h1>
            <p className="max-w-prose text-sm leading-relaxed text-on-surface-variant md:text-base">
              Every contribution directly supports temperature-controlled blood
              transport, rapid screening kits, and voluntary blood donation
              camps across Bangladesh.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={openModal}
                className="pulse-btn inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                <HandCoins className="size-4" aria-hidden="true" />
                Give Fund
              </button>
              <div className="inline-flex items-center gap-2 text-xs text-on-surface-variant sm:text-sm">
                <ShieldCheck className="size-4 text-success" aria-hidden="true" />
                Secured via SSLCommerz &amp; Stripe
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-low p-5 sm:p-6 lg:col-span-5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Where your support goes
            </h2>
            <div className="flex flex-col gap-4">
              {IMPACT_ITEMS.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <item.icon
                    className={cn("mt-0.5 size-5 shrink-0", item.iconClass)}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="text-xs leading-relaxed text-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ledger header + gateway filter */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Recent contributions
            </h2>
            <p className="mt-0.5 text-sm text-on-surface-variant">
              Verified donor contributions to PulseAid
            </p>
            <p className="mt-1 text-[11px] text-on-surface-variant">
              Preview ledger — payment gateway sync is not connected yet.
            </p>
          </div>
          <select
            aria-label="Filter by payment gateway"
            value={gatewayFilter}
            onChange={(event) =>
              setGatewayFilter(event.target.value as "all" | PaymentGateway)
            }
            className="h-11 rounded-xl border border-outline-variant bg-surface-lowest px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All Gateways</option>
            <option value="SSLCommerz">SSLCommerz</option>
            <option value="Stripe">Stripe</option>
          </select>
        </div>

        {/* Contributions table */}
        <div className="w-full overflow-x-auto rounded-2xl border border-outline-variant bg-surface-lowest">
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
              {visibleContributions.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-on-surface-variant"
                  >
                    No contributions found for this gateway yet.
                  </td>
                </tr>
              ) : (
                visibleContributions.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-surface-low"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <InitialsAvatar name={entry.donorName} size="sm" />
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
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-md gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
        >
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-outline-variant p-5">
              <div className="flex flex-col gap-1">
                <DialogTitle className="font-heading text-lg font-bold text-foreground">
                  Contribute to PulseAid
                </DialogTitle>
                <DialogDescription className="text-xs leading-relaxed text-on-surface-variant">
                  Choose an amount and payment gateway to support emergency blood
                  logistics.
                </DialogDescription>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close funding dialog"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-low hover:text-foreground"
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
                        className={cn(
                          "rounded-xl border py-2 font-mono text-xs font-semibold transition-colors",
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
                  min={100}
                  step={1}
                  required
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value);
                    setFormError(null);
                  }}
                  aria-invalid={Boolean(formError)}
                  className={`${inputClass} font-mono`}
                />
                {formError && (
                  <span role="alert" className="text-xs text-danger">
                    {formError}
                  </span>
                )}
              </label>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-xs font-semibold text-foreground">
                  Payment Gateway
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["SSLCommerz", "Stripe"] as const).map((option) => {
                    const active = gateway === option;
                    return (
                      <label
                        key={option}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-colors",
                          active
                            ? "border-primary bg-primary/5 text-foreground"
                            : "border-outline-variant text-on-surface-variant hover:border-primary/40",
                        )}
                      >
                        <input
                          type="radio"
                          name="gateway"
                          value={option}
                          checked={active}
                          onChange={() => setGateway(option)}
                          className="size-4 accent-[var(--primary)]"
                        />
                        {option}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
                <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                Payment gateway checkout is previewed locally until the backend
                contribution endpoint is connected.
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
                type="submit"
                className="pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Proceed to Pay
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
