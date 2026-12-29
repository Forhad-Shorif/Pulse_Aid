import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Search, ShieldCheck } from "lucide-react";

import { HeroPrimaryAction } from "@/components/Home-Page/HeroPrimaryAction";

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
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 md:gap-8 md:py-10 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-3.5 sm:gap-4 md:gap-5 lg:col-span-6">
          <span className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 text-[10px] font-semibold text-foreground sm:px-3 sm:py-1 sm:text-[11px]">
            <ShieldCheck className="size-3 shrink-0 text-primary sm:size-3.5" aria-hidden="true" />
            <span className="truncate">People Helping People • All 64 Districts</span>
          </span>

          <h1 className="font-heading text-[28px] leading-[1.12] font-extrabold tracking-tight text-balance text-foreground sm:text-4xl md:text-5xl md:leading-[1.08]">
            Someone near you needs blood.{" "}
            <span className="text-primary">You can help.</span>
          </h1>

          <p className="max-w-xl text-[13px] leading-relaxed text-pretty text-on-surface-variant sm:text-sm md:text-base">
            Quickly find a nearby blood donor in your area, or sign up to help a
            patient in an emergency. Simple, safe, and free for everyone.
          </p>

          <div className="grid grid-cols-2 items-stretch gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <HeroPrimaryAction />
            <Link
              href="/search-donors"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface-lowest px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-low sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm md:px-6 md:py-3"
            >
              <Search className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
              Search Donors
            </Link>
          </div>

          <ul className="flex flex-col gap-1.5 border-t border-outline-variant pt-3.5 sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-1.5 sm:pt-4 md:gap-x-6 md:gap-y-2.5 md:pt-5">
            {HERO_POINTS.map((point) => (
              <li
                key={point}
                className="inline-flex items-center gap-1.5 text-[11px] leading-snug font-medium text-on-surface-variant sm:gap-2 sm:text-xs"
              >
                <BadgeCheck
                  className="size-3.5 shrink-0 text-primary sm:size-4"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>

          {/* Impact metrics: honest placeholders until public analytics is available */}
          <dl
            aria-label="PulseAid impact metrics"
            className="grid grid-cols-3 gap-2 border-t border-outline-variant pt-3.5 sm:pt-4 md:gap-3 md:pt-5"
          >
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-0.5 text-[10px] leading-tight text-on-surface-variant sm:text-xs">
                  {stat.label}
                </dt>
                <dd className="font-mono text-base font-semibold text-foreground tabular-nums sm:text-lg md:text-xl lg:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="order-first lg:order-none lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-low shadow-[0_24px_60px_-40px_rgb(39_24_22/45%)] sm:rounded-2xl">
            <Image
              src="/images/hero-blood-donation.jpg"
              alt="Voluntary blood donor resting comfortably at a donation center"
              width={1200}
              height={896}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-40 w-full object-cover sm:h-52 md:h-64 lg:h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
