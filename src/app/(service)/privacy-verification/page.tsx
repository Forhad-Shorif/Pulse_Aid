import type { Metadata } from "next";
import { ClipboardCheck, Gavel, Lock, ShieldCheck } from "lucide-react";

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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 pb-24 sm:px-6 md:py-14">
      {/* Page header */}
      <section className="flex max-w-3xl flex-col gap-3">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Trust &amp; Governance
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
          Privacy, verification &amp; voluntary standards
        </h1>
        <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
          PulseAid protects donor privacy while keeping every hospital blood
          request accountable through volunteer review and zero-brokerage rules.
        </p>
      </section>

      {/* Core policies */}
      <section
        aria-label="Verification and privacy policies"
        className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3"
      >
        {POLICIES.map((policy) => (
          <article
            key={policy.title}
            className="flex h-full flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-low">
              <policy.icon
                className={`size-5 ${policy.iconClass}`}
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {policy.title}
              </h2>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {policy.description}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Account data handling */}
      <section className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-4 sm:gap-5 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          How your account data is handled
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:p-4 dark:bg-surface-low/70">
            <h3 className="font-heading text-base font-bold text-foreground">
              Locked Primary Email
            </h3>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Your registered email cannot be altered from profile settings to
              preserve audit trails and prevent account hijacking.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:p-4 dark:bg-surface-low/70">
            <h3 className="font-heading text-base font-bold text-foreground">
              Report &amp; Moderation Desk
            </h3>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Suspicious blood requests can be escalated to the admin and
              volunteer moderation desk for review and action.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
