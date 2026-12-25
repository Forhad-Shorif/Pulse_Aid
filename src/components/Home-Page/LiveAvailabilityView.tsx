"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  PhoneCall,
  Search,
  SearchX,
  Touchpad,
} from "lucide-react";
import { useState } from "react";

import {
  ErrorState,
  LoadingPanel,
} from "@/components/Dashboards/DashboardUi";
import { LiveAvailabilityHighlights } from "@/components/Home-Page/LiveAvailabilityHighlights";
import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { DistrictSelect, UpazilaSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublicAvailability } from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import { getDistrictName } from "@/lib/constants/districts";
import { getUpazilaName } from "@/lib/constants/upazilas";
import type { BloodGroup } from "@/lib/types/blood-group";

const selectClass =
  "h-11 w-full rounded-xl border border-outline-variant bg-surface-lowest px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 sm:w-auto";

// What: public live donor availability directory.
// Why: gives patients/volunteers an at-a-glance list of donors available now,
// filterable by blood group and district before opening full contact details.
// How: queries the public `/availability` endpoint whenever a filter changes,
// renders loading/error/empty states, and links each card to its detail route.
export function LiveAvailabilityView() {
  const [bloodGroup, setBloodGroup] = useState<"all" | BloodGroup>("all");
  const [district, setDistrict] = useState("all");
  const [upazila, setUpazila] = useState("all");

  const districtName = district === "all" ? "" : getDistrictName(district);
  const upazilaName = upazila === "all" ? "" : getUpazilaName(upazila);
  const query = useApiQuery(
    `public-availability:${bloodGroup}:${districtName}:${upazilaName}`,
    (signal) =>
      getPublicAvailability(
        {
          bloodGroup: bloodGroup === "all" ? undefined : bloodGroup,
          district: districtName || undefined,
          upazila: upazilaName || undefined,
          limit: 50,
        },
        signal,
      ),
  );
  const posts = query.data?.items ?? [];

  const hasFilters =
    bloodGroup !== "all" || district !== "all" || upazila !== "all";

  // A new district invalidates the previous upazila, so reset it to all.
  function changeDistrict(nextDistrict: string) {
    setDistrict(nextDistrict);
    setUpazila("all");
  }

  function resetFilters() {
    setBloodGroup("all");
    setDistrict("all");
    setUpazila("all");
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 pb-20 sm:px-6 md:py-12">
      <div className="flex flex-col gap-7">
        <header className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 text-xs font-semibold text-on-success-container">
            <span className="inline-block size-2 rounded-full bg-success" aria-hidden="true" />
            Live Now • Verified Donors
          </span>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
            Live Donor Availability Posts
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-variant md:text-base">
            Donors who are ready to donate right now. Filter by blood group or
            district, then open any card for full location and contact details.
          </p>
        </header>

        <LiveAvailabilityHighlights />

        {/* Filters */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-lowest p-4 sm:p-5 lg:flex-row lg:items-center">
          <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter by blood group"
              value={bloodGroup}
              onChange={(event) =>
                setBloodGroup(event.target.value as "all" | BloodGroup)
              }
              className={`${selectClass} font-mono`}
            >
              <option value="all">All Blood Groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <DistrictSelect
              value={district}
              onChange={changeDistrict}
              includeAll
              allLabel="All Districts"
              ariaLabel="Filter by district"
              className={selectClass}
            />

            <UpazilaSelect
              districtId={district === "all" ? "" : district}
              value={upazila}
              onChange={setUpazila}
              includeAll
              allLabel="All Upazilas"
              ariaLabel="Filter by upazila"
              className={selectClass}
            />
          </div>

          <Link
            href="/dashboard/donors"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface-low px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-surface-container"
          >
            <MapPin className="size-4" aria-hidden="true" />
            Post My Availability
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Available Donors Ready Now
            </h2>
            <p className="mt-0.5 text-sm text-on-surface-variant">
              Showing {posts.length} active availability{" "}
              {posts.length === 1 ? "post" : "posts"}
            </p>
            <p className="mt-1 text-[11px] text-on-surface-variant">
              Only donors who opted in to share contact details appear here.
            </p>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
            <Touchpad className="size-4 text-primary" aria-hidden="true" />
            Tap View Details on any card for phone &amp; email
          </p>
        </div>

        {query.isLoading && !query.data ? (
          <LoadingPanel rows={4} />
        ) : query.error ? (
          <ErrorState message={query.error} onRetry={query.refetch} />
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-surface-lowest px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-surface-container text-primary">
              <SearchX className="size-5" aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <h2 className="font-heading text-lg font-bold text-foreground">
                No availability posts match your filter
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                Try clearing the district, upazila, or blood group filter to view all live
                donor posts.
              </p>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="pulse-btn inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-lowest p-5 transition-colors hover:border-primary/40 sm:p-6"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <InitialsAvatar name={post.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate font-heading text-base font-bold text-foreground">
                          {post.name}
                        </h3>
                        <BadgeCheck
                          className="size-4 shrink-0 text-primary"
                          aria-label="Verified donor"
                        />
                      </div>
                      <div className="text-xs leading-snug text-on-surface-variant">
                        <p className="truncate font-medium text-foreground">
                          {post.upazila || "—"}
                        </p>
                        <p className="truncate">{post.district || "—"}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-3 py-1 font-mono text-xs font-semibold text-primary">
                      {post.bloodGroup}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 rounded-xl bg-surface-low p-3">
                    <span className="text-sm font-semibold text-foreground">
                      {post.area}
                    </span>
                    <span className="font-mono text-xs text-success">
                      {post.availableTime}
                    </span>
                  </div>

                  {post.note && (
                    <p className="text-sm leading-relaxed text-on-surface-variant">
                      {post.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container">
                      Available
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-on-surface-variant">
                      <PhoneCall
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      Direct contact
                    </span>
                  </div>
                  <Link
                    href={`/live-availability/${encodeURIComponent(post.id)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-surface-low px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    View Details
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-low p-5">
          <p className="inline-flex items-center gap-2 text-sm text-on-surface-variant">
            <Search className="size-4 text-primary" aria-hidden="true" />
            Looking for a specific blood group and upazila? Use full donor search.
          </p>
          <Link
            href="/search-donors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Search Donors
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
