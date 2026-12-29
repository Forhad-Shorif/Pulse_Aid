import type { Metadata } from "next";
import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  Clock,
  Droplets,
  FlaskConical,
  Megaphone,
  Search,
  Stethoscope,
  UserSearch,
  Weight,
} from "lucide-react";

import { SafetyGuideCompatibility } from "@/components/Service/SafetyGuideCompatibility";

export const metadata: Metadata = {
  title: "Services & Safety Guide",
  description:
    "Explore PulseAid's 24/7 blood coordination services, compatibility guide, and mandatory donor safety standards.",
};

const SERVICES = [
  {
    icon: Ambulance,
    iconClass: "text-primary",
    title: "24/7 Emergency Dispatch",
    description:
      "Our volunteer desk verifies urgent hospital blood requests and alerts nearby eligible donors across all 64 districts.",
  },
  {
    icon: UserSearch,
    iconClass: "text-info",
    title: "Upazila-Level Matching",
    description:
      "Filter verified donors by blood group, district, and upazila so patients reach compatible donors without delay.",
  },
  {
    icon: Megaphone,
    iconClass: "text-success",
    title: "District Blood Camps",
    description:
      "Community drives organized with medical colleges and local volunteers, supported by transparent community funding.",
  },
] as const;

const SAFETY_RULES = [
  {
    icon: Clock,
    iconClass: "text-success",
    title: "90-Day Minimum Interval",
    description:
      "Donors must wait at least 90 days between whole blood donations for full hemoglobin recovery.",
  },
  {
    icon: Weight,
    iconClass: "text-primary",
    title: "Age & Weight Requirements",
    description:
      "Healthy adults aged 18 to 60 weighing at least 50 kg with normal blood pressure and pulse.",
  },
  {
    icon: FlaskConical,
    iconClass: "text-info",
    title: "Hospital Cross-Matching",
    description:
      "All blood units undergo standard hospital screening and cross-matching prior to transfusion.",
  },
  {
    icon: Droplets,
    iconClass: "text-success",
    title: "Pre & Post-Donation Care",
    description:
      "Eat a light meal, stay well hydrated before donating, and rest for 15 minutes afterward.",
  },
] as const;

// What: public Services & Safety Guide page.
// Why: explains PulseAid coordination services, compatibility basics, and the
// 90-day donor safety standards in one shareable educational reference.
// How: server-rendered static cards plus a lightweight client compatibility
// selector; medical guidance is framed as general information, not clearance.
export default function SafetyGuidePage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 pb-20 sm:gap-8 sm:px-6 sm:py-10 md:py-14">
      {/* Page header */}
      <section className="flex max-w-3xl flex-col gap-2.5 sm:gap-3">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 text-[11px] font-semibold text-primary sm:px-3 sm:py-1 sm:text-xs">
          <Stethoscope className="size-3.5 sm:size-4" aria-hidden="true" />
          Services &amp; Safety Guide
        </span>
        <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
          Blood coordination services &amp; donor safety standards
        </h1>
        <p className="text-xs leading-relaxed text-pretty text-on-surface-variant sm:text-sm md:text-base">
          Everything patients, hospitals, and voluntary donors need to know
          about our 24/7 coordination services, blood group compatibility, and
          the 90-day safe donation interval.
        </p>
      </section>

      {/* Quick section jump for mobile readability */}
      <nav aria-label="Safety guide sections" className="flex flex-wrap gap-1.5 sm:gap-2">
        <a
          href="#services"
          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:text-xs"
        >
          <Ambulance className="size-3.5 text-primary" aria-hidden="true" />
          Services
        </a>
        <a
          href="#compatibility"
          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:text-xs"
        >
          <FlaskConical className="size-3.5 text-primary" aria-hidden="true" />
          Compatibility
        </a>
        <a
          href="#safety"
          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:text-xs"
        >
          <Stethoscope className="size-3.5 text-primary" aria-hidden="true" />
          Safety Rules
        </a>
      </nav>

      {/* Coordination services */}
      <section
        id="services"
        aria-label="Coordination services"
        className="grid scroll-mt-24 grid-cols-1 items-stretch gap-2.5 sm:scroll-mt-28 sm:gap-5 md:grid-cols-3"
      >
        {SERVICES.map((service) => (
          <article
            key={service.title}
            className="flex h-full flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:gap-4 sm:p-6 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-surface-low sm:size-11 sm:rounded-xl">
              <service.icon
                className={`size-4.5 sm:size-5 ${service.iconClass}`}
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
                {service.title}
              </h2>
              <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                {service.description}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Compatibility guide */}
      <section
        id="compatibility"
        className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:scroll-mt-28 sm:gap-6 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
      >
        <SafetyGuideCompatibility />
      </section>

      {/* Donor safety guidelines */}
      <section
        id="safety"
        className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:scroll-mt-28 sm:gap-5 sm:p-6 md:gap-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
      >
        <div className="flex flex-col gap-1 border-b border-outline-variant pb-3 sm:pb-4">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Donor Safety Guidelines
          </h2>
          <p className="text-xs text-on-surface-variant sm:text-sm">
            Mandatory health and interval standards enforced across PulseAid.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
          {SAFETY_RULES.map((rule) => (
            <div
              key={rule.title}
              className="flex items-start gap-2.5 rounded-xl border border-outline-variant bg-surface-low p-3 sm:gap-3 sm:p-4 dark:bg-surface-low/70"
            >
              <rule.icon
                className={`mt-0.5 size-4.5 shrink-0 sm:size-5 ${rule.iconClass}`}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                  {rule.title}
                </h3>
                <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                  {rule.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-links to related guides */}
      <section className="flex flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-lowest p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <div className="min-w-0">
          <h2 className="font-heading text-sm font-bold text-foreground sm:text-base">
            Need matching donors or a compatibility quick check?
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
            Open the full ABO/Rh reference matrix or search verified donors by district and upazila.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap">
          <Link
            href="/blood-compatibility"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-surface-low sm:h-10 sm:px-4 sm:text-xs"
          >
            <FlaskConical className="size-3.5 text-primary" aria-hidden="true" />
            Compatibility
          </Link>
          <Link
            href="/search-donors"
            className="pulse-btn inline-flex h-9 items-center justify-center gap-1.5 px-3 text-[11px] font-semibold sm:h-10 sm:px-4 sm:text-xs"
          >
            <Search className="size-3.5" aria-hidden="true" />
            Find Donors
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <p className="text-[11px] leading-relaxed text-on-surface-variant sm:text-xs">
        These guidelines are general information, not medical advice. Final
        donor eligibility and transfusion decisions always rest with the hospital
        blood bank and qualified healthcare professionals.
      </p>
    </div>
  );
}
