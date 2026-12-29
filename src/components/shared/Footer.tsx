import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  Droplet,
  Mail,
  MapPin,
  PhoneCall,
  Search,
} from "lucide-react";

const PLATFORM_LINKS = [
  { label: "Home", href: "/" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search-donors" },
  { label: "Support Funding", href: "/funding" },
];

const PORTAL_LINKS = [
  { label: "Join as a Donor", href: "/register" },
  { label: "Donor & Volunteer Login", href: "/login" },
  { label: "Services & Safety Guide", href: "/safety-guide" },
  { label: "Blood Compatibility Guide", href: "/blood-compatibility" },
];

// What: shared public footer from the PulseAid Figma home page.
// Why: gives every public page consistent emergency, platform and legal links.
// How: server-renderable static markup; emergency CTA and helpline stay visible
// on mobile through the stacked layout.
export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-inverse-surface text-inverse-on-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-7 pb-6 sm:gap-8 sm:px-6 sm:pt-10 sm:pb-6">
        {/* Emergency coordination banner */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-inverse-outline/50 bg-inverse-surface p-4 sm:gap-5 sm:p-7 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1 self-start rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px]">
              <span
                className="inline-block size-1.5 rounded-full bg-primary-foreground"
                aria-hidden="true"
              />
              24/7 Rapid Blood Coordination
            </span>
            <h2 className="font-heading text-base font-bold text-inverse-on-surface sm:text-2xl">
              Every second counts in a hospital emergency.
            </h2>
            <p className="text-xs leading-snug text-inverse-on-surface/70 sm:text-sm sm:leading-relaxed">
              Search verified donors by blood group and upazila, or respond to
              urgent hospital requests across all 64 districts.
            </p>
          </div>

          <div className="grid grid-cols-2 items-stretch gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <Link
              href="/search-donors"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Search className="size-3.5 sm:size-4" aria-hidden="true" />
              Find Donors Now
            </Link>
            <Link
              href="/donation-requests"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-inverse-outline px-2.5 py-2 text-xs font-semibold text-inverse-on-surface transition-colors hover:bg-inverse-on-surface/10 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Ambulance className="size-3.5 sm:size-4" aria-hidden="true" />
              Active Requests
            </Link>
          </div>
        </div>

        {/* Footer columns */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 pt-1 sm:grid-cols-2 sm:gap-8 sm:pt-2 lg:grid-cols-12 lg:gap-6">
          <div className="col-span-2 flex flex-col gap-3 sm:gap-4 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2 sm:gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground sm:size-9">
                <Droplet className="size-4 sm:size-5" fill="currentColor" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-heading text-base font-extrabold text-inverse-on-surface sm:text-lg">
                  PulseAid
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-wider text-inverse-on-surface/65 sm:text-[10px]">
                  Verified Blood Network
                </span>
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-inverse-on-surface/70 sm:text-sm">
              Connecting voluntary blood donors with patients, hospitals, and
              district coordinators across all 64 districts of Bangladesh.
            </p>

            <div className="flex items-center gap-2 sm:pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow PulseAid on X"
                className="grid size-8 place-items-center rounded-full border border-inverse-outline text-inverse-on-surface transition-colors hover:bg-primary hover:text-primary-foreground sm:size-9"
              >
                <svg
                  className="size-3.5 fill-current sm:size-4"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="tel:+8801335292712"
                aria-label="Call PulseAid emergency helpline"
                className="grid size-8 place-items-center rounded-full border border-inverse-outline text-inverse-on-surface transition-colors hover:bg-primary hover:text-primary-foreground sm:size-9"
              >
                <PhoneCall className="size-3.5 sm:size-4" aria-hidden="true" />
              </a>
              <a
                href="mailto:forhadshorif79@gmail.com"
                aria-label="Email PulseAid support"
                className="grid size-8 place-items-center rounded-full border border-inverse-outline text-inverse-on-surface transition-colors hover:bg-primary hover:text-primary-foreground sm:size-9"
              >
                <Mail className="size-3.5 sm:size-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 sm:gap-2.5 lg:col-span-2">
            <h3 className="font-heading text-xs font-semibold text-inverse-on-surface sm:text-sm">
              Platform
            </h3>
            {PLATFORM_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs leading-snug text-inverse-on-surface/70 transition-colors hover:text-inverse-on-surface sm:text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 sm:gap-2.5 lg:col-span-3">
            <h3 className="font-heading text-xs font-semibold text-inverse-on-surface sm:text-sm">
              Portals &amp; Guides
            </h3>
            {PORTAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs leading-snug text-inverse-on-surface/70 transition-colors hover:text-inverse-on-surface sm:text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="col-span-2 lg:col-span-3">
            <div className="flex flex-col gap-2 rounded-xl border border-inverse-outline/60 p-3 sm:gap-3 sm:p-4">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span
                  className="inline-block size-2 rounded-full bg-success"
                  aria-hidden="true"
                />
                <span className="font-heading text-[11px] font-semibold text-inverse-on-surface sm:text-xs">
                  All 64 Districts Active
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] text-inverse-on-surface/65 sm:text-xs">
                  Emergency Dispatch
                </span>
                <a
                  href="tel:+8801335292712"
                  className="font-mono text-xs font-semibold text-inverse-on-surface hover:underline sm:text-sm"
                >
                  +880 1711-000911
                </a>
              </div>
              <div className="flex flex-col gap-0.5 border-t border-inverse-outline/50 pt-1.5 sm:pt-2">
                <span className="flex items-center gap-1.5 text-[11px] text-inverse-on-surface/65 sm:text-xs">
                  <MapPin className="size-3 shrink-0 sm:size-3.5" aria-hidden="true" />
                  Shahbagh Coordination Hub
                </span>
                <span className="text-[11px] text-inverse-on-surface/65 sm:text-xs">
                  Dhaka 1000, Bangladesh
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Legal bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-inverse-outline/50 pt-4 sm:flex-row sm:gap-3 sm:pt-6">
          <p className="text-center text-[11px] text-inverse-on-surface/65 sm:text-xs">
            © 2026 PulseAid Blood Donation Network. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-inverse-on-surface/65 sm:gap-4 sm:text-xs">
            <Link
              href="/safety-guide"
              className="inline-flex items-center gap-1 transition-colors hover:text-inverse-on-surface"
            >
              Donor Safety Guidelines
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/privacy-verification"
              className="transition-colors hover:text-inverse-on-surface"
            >
              Privacy &amp; Verification
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
