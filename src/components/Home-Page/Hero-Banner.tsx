import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, Search, ShieldCheck } from "lucide-react";

const HERO_POINTS = [
  "Verified voluntary donor network",
  "Search by blood group and district",
  "Always free — no middleman or brokerage",
];

// Latest Figma hero shows three impact stats. Until backend public analytics
// exists we render honest placeholders instead of fabricated numbers.
const IMPACT_STATS = [
  { label: "Active Donors", value: "—" },
  { label: "Lives Supported", value: "—" },
  { label: "Avg. Response", value: "—" },
];

// What: top home hero from the latest Figma design.
// Why: introduces PulseAid with clear donor/search CTAs and trust points.
// How: server-renderable static section; impact metrics stay honest placeholders
// until the backend exposes a safe public aggregate endpoint.
export function HeroBanner() {
  return (
    <section className="border-b border-outline-variant bg-surface-lowest dark:bg-linear-to-br dark:from-surface-lowest dark:via-background dark:to-surface-low">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-5 lg:col-span-6">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-outline-variant bg-surface-low px-3 py-1 text-[11px] font-semibold text-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            People Helping People • All 64 Districts
          </span>

          <h1 className="font-heading text-4xl leading-[1.1] font-extrabold tracking-tight text-balance text-foreground sm:text-5xl sm:leading-[1.08]">
            Someone near you needs blood.{" "}
            <span className="text-primary">You can help.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-pretty text-on-surface-variant">
            Quickly find a nearby blood donor in your area, or sign up to help a
            patient in an emergency. Simple, safe, and free for everyone.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="pulse-btn inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
            >
              <HeartHandshake className="size-4" aria-hidden="true" />
              Join as a Donor
            </Link>
            <Link
              href="/search-donors"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
            >
              <Search className="size-4 text-primary" aria-hidden="true" />
              Search Donors
            </Link>
          </div>

          <ul className="flex flex-col gap-2.5 border-t border-outline-variant pt-5 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {HERO_POINTS.map((point) => (
              <li
                key={point}
                className="inline-flex items-center gap-2 text-xs font-medium text-on-surface-variant"
              >
                <BadgeCheck
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>

          {/* Impact metrics: honest placeholders until public analytics is available */}
          <dl
            aria-label="PulseAid impact metrics"
            className="grid grid-cols-3 gap-3 border-t border-outline-variant pt-5"
          >
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-0.5 text-xs text-on-surface-variant">
                  {stat.label}
                </dt>
                <dd className="font-mono text-xl font-semibold text-foreground tabular-nums sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-low shadow-[0_24px_60px_-40px_rgb(39_24_22/45%)]">
            <Image
              src="/images/hero-blood-donation.jpg"
              alt="Voluntary blood donor resting comfortably at a donation center"
              width={1200}
              height={896}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-72 w-full object-cover md:h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
