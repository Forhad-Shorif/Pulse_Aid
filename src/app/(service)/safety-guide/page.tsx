import type { Metadata } from "next";
import {
  Ambulance,
  Clock,
  Droplets,
  FlaskConical,
  Megaphone,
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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 pb-24 sm:px-6 md:py-14">
      {/* Page header */}
      <section className="flex max-w-3xl flex-col gap-3">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 text-xs font-semibold text-primary">
          <Stethoscope className="size-4" aria-hidden="true" />
          Services &amp; Safety Guide
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
          Blood coordination services &amp; donor safety standards
        </h1>
        <p className="text-sm leading-relaxed text-pretty text-on-surface-variant md:text-base">
          Everything patients, hospitals, and voluntary donors need to know
          about our 24/7 coordination services, blood group compatibility, and
          the 90-day safe donation interval.
        </p>
      </section>

      {/* Coordination services */}
      <section
        id="services"
        aria-label="Coordination services"
        className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3"
      >
        {SERVICES.map((service) => (
          <article
            key={service.title}
            className="flex h-full flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-5 sm:p-6 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-low">
              <service.icon
                className={`size-5 ${service.iconClass}`}
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {service.title}
              </h2>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {service.description}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Compatibility guide */}
      <section
        id="compatibility"
        className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-4 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
      >
        <SafetyGuideCompatibility />
      </section>

      {/* Donor safety guidelines */}
      <section
        id="safety"
        className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface-lowest p-4 sm:gap-6 sm:p-6 md:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low"
      >
        <div className="flex flex-col gap-1 border-b border-outline-variant pb-4">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Donor Safety Guidelines
          </h2>
          <p className="text-sm text-on-surface-variant">
            Mandatory health and interval standards enforced across PulseAid.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SAFETY_RULES.map((rule) => (
            <div
              key={rule.title}
              className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-low p-3.5 sm:p-4 dark:bg-surface-low/70"
            >
              <rule.icon
                className={`mt-0.5 size-5 shrink-0 ${rule.iconClass}`}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-base font-bold text-foreground">
                  {rule.title}
                </h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {rule.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-on-surface-variant">
        These guidelines are general information, not medical advice. Final
        donor eligibility and transfusion decisions always rest with the hospital
        blood bank and qualified healthcare professionals.
      </p>
    </div>
  );
}
