import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Gavel, Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy & Verification",
  description:
    "Learn how PulseAid verifies blood requests, protects donor contact privacy, and enforces a strict zero-brokerage voluntary policy.",
};

const POLICIES = [
  {
    icon: ClipboardCheck,
    iconClass: "text-primary",
    title: "Request Verification",
    description:
      "Hospital name, ward, and emergency contact details are reviewed by district volunteers before urgent notices go out.",
  },
  {
    icon: Lock,
    iconClass: "text-success",
    title: "Contact Privacy",
    description:
      "Donor phone numbers and present addresses stay hidden from public search and are shared only when a donor accepts a request.",
  },
  {
    icon: Gavel,
    iconClass: "text-info",
    title: "Zero-Brokerage Policy",
    description:
      "Blood donation on PulseAid is strictly voluntary. Any commercial solicitation or fake request is immediately suspended.",
  },
] as const;

// What: public privacy, verification, and voluntary-standards page.
// Why: builds trust by documenting how requests are reviewed, how donor data
// is protected, and why commercial blood brokering is prohibited.
// How: static server-rendered policy cards matching the Figma design system.
export default function PrivacyVerificationPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 pb-20 sm:gap-8 sm:px-6 sm:py-10 md:py-14">
      {/* Page header */}
      <section className="flex max-w-3xl flex-col gap-2.5 sm:gap-3">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 text-[11px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-xs">
          <ShieldCheck className="size-3.5 sm:size-4" aria-hidden="true" />
          Trust &amp; Governance
        </span>
        <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
          Privacy, verification &amp; voluntary standards
        </h1>
        <p className="text-xs leading-relaxed text-pretty text-on-surface-variant sm:text-sm md:text-base">
          PulseAid protects donor privacy while keeping every hospital blood
          request accountable through volunteer review and zero-brokerage rules.
        </p>
      </section>

      {/* Core policies */}
      <section
        aria-label="Verification and privacy policies"
        className="grid grid-cols-1 items-stretch gap-2.5 sm:gap-5 md:grid-cols-3"
      >
        {POLICIES.map((policy) => (
          <article
            key={policy.title}
            className="flex h-full flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-4 sm:p-6 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-surface-low sm:size-11 sm:rounded-xl">
              <policy.icon
                className={`size-4.5 sm:size-5 ${policy.iconClass}`}
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
                {policy.title}
              </h2>
              <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                {policy.description}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Account data handling */}
      <section className="flex flex-col gap-3.5 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-5 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          How your account data is handled
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-4 dark:bg-surface-low/70">
            <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
              Locked Primary Email
            </h3>
            <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Your registered email cannot be altered from profile settings to
              preserve audit trails and prevent account hijacking.
            </p>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:gap-1.5 sm:p-4 dark:bg-surface-low/70">
            <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
              Report &amp; Moderation Desk
            </h3>
            <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Suspicious blood requests can be escalated to the admin and
              volunteer moderation desk for review and action.
            </p>
          </div>
        </div>
      </section>

      {/* Related guides */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/safety-guide"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:flex-none sm:text-xs"
        >
          Services &amp; Safety Guide
          <ArrowRight className="size-3.5 text-primary" aria-hidden="true" />
        </Link>
        <Link
          href="/blood-compatibility"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:flex-none sm:text-xs"
        >
          Blood Compatibility Guide
          <ArrowRight className="size-3.5 text-primary" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
