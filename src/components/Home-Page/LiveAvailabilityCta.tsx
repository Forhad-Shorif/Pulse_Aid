import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";

import { LiveAvailabilityHighlights } from "@/components/Home-Page/LiveAvailabilityHighlights";

// What: Live Donor Availability CTA band from the latest Figma home page.
// Why: links visitors to public donor availability posts without inventing live counts.
// How: static server section with the shared 3-point highlight strip so guests
// understand they can contact ready donors directly before leaving the page.
export function LiveAvailabilityCta() {
  return (
    <section
      aria-labelledby="live-availability-cta-heading"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 md:py-10"
    >
      <div className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface-lowest p-6 shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-xs font-semibold text-on-success-container">
              <span
                className="inline-block size-2 rounded-full bg-success"
                aria-hidden="true"
              />
              Live Now • Direct Donor Contact
            </span>
            <h2
              id="live-availability-cta-heading"
              className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
            >
              Live Donor Availability
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant md:text-base">
              Verified donors ready to donate right now—see who is available in
              your district and view their direct contact details.
            </p>
          </div>

          <Link
            href="/live-availability"
            className="pulse-btn inline-flex shrink-0 items-center justify-center gap-2 self-start px-4 py-2.5 text-xs font-semibold sm:px-5 md:self-center md:px-6 md:py-3 md:text-sm"
          >
            <Radio className="size-4" aria-hidden="true" />
            View Live Availability
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <LiveAvailabilityHighlights />
      </div>
    </section>
  );
}
