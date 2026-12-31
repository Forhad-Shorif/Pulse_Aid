"use client";

import Link from "next/link";
import { Eye, HeartPulse, Search } from "lucide-react";
import { useState } from "react";

import {
  dashboardCardClass,
  dashboardInputClass,
  dashboardSelectClass,
  EmptyState,
  ErrorState,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboards/DashboardUi";
import { DistrictSelect } from "@/components/shared/LocationSelects";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublicAvailability } from "@/lib/api/Dashboard_Api";
import { BLOOD_GROUPS } from "@/lib/constants/blood";
import { getDistrictName } from "@/lib/constants/districts";
import type { BloodGroup } from "@/lib/types/blood-group";

// What: shared staff list of active live donor availability posts.
// Why: admins and volunteers need a quick read-only view of live posts with a detail link.
// How: reuses the public availability API and links each row to the existing
// public detail page; no backend or extra staff logic needed.
export function LivePostsView() {
  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState<"all" | BloodGroup>("all");
  const [district, setDistrict] = useState("all");

  const districtName = district === "all" ? "" : getDistrictName(district);
  const query = useApiQuery(
    `staff:live-posts:${bloodGroup}:${districtName}`,
    (signal) =>
      getPublicAvailability(
        {
          bloodGroup: bloodGroup === "all" ? undefined : bloodGroup,
          district: districtName || undefined,
          limit: 50,
        },
        signal,
      ),
  );
  const allPosts = query.data?.items ?? [];

  // Simple client-side keyword search across the loaded live posts.
  const keyword = search.trim().toLowerCase();
  const posts = keyword
    ? allPosts.filter((post) =>
        [
          post.name,
          post.email,
          post.bloodGroup,
          post.area,
          post.upazila,
          post.district,
          post.availableTime,
        ].some((value) => value.toLowerCase().includes(keyword)),
      )
    : allPosts;
  const hasFilters =
    Boolean(keyword) || bloodGroup !== "all" || district !== "all";

  return (
    <>
      <PageHeader
        icon={HeartPulse}
        title="Live Posts"
        description="View active donor availability posts and open any post to see full details."
      />

      <form
        onSubmit={(event) => event.preventDefault()}
        className={`${dashboardCardClass} grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12`}
      >
        <label className="relative sm:col-span-6">
          <span className="sr-only">Search live posts</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search donor, area, or time..."
            className={`${dashboardInputClass} pl-9`}
          />
        </label>

        <label className="sm:col-span-3">
          <span className="sr-only">Filter by blood group</span>
          <select
            value={bloodGroup}
            onChange={(event) =>
              setBloodGroup(event.target.value as "all" | BloodGroup)
            }
            className={`${dashboardSelectClass} font-mono`}
          >
            <option value="all">All Blood Groups</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </label>

        <div className="sm:col-span-3">
          <DistrictSelect
            value={district}
            onChange={setDistrict}
            includeAll
            allLabel="All Districts"
            ariaLabel="Filter by district"
            className={dashboardSelectClass}
          />
        </div>
      </form>

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : posts.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching live posts" : "No live availability posts"}
          description={
            hasFilters
              ? "Try a different search keyword, blood group, or district."
              : "Active donor availability posts will appear here."
          }
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-low text-[11px] uppercase tracking-wide text-on-surface-variant">
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Available Time</th>
                  <th className="px-4 py-3 font-semibold">Posted</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="border-b border-outline-variant/70 last:border-b-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">
                        {post.name || "Unnamed donor"}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {post.email || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-surface-container px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                        {post.bloodGroup || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs leading-snug text-on-surface-variant">
                      <span className="block font-medium text-foreground">
                        {post.upazila || "—"}
                      </span>
                      <span className="block">{post.district || "—"}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">
                      {post.availableTime || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">
                      {formatDhakaDate(post.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Link
                          href={`/live-availability/${encodeURIComponent(post.id)}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/tablet cards: one column on phones, two on tablets */}
          <ul className="grid grid-cols-1 gap-2.5 p-2.5 sm:grid-cols-2 sm:gap-3 sm:p-3 lg:hidden">
            {posts.map((post) => (
              <li
                key={post.id}
                className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-lowest p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {post.name || "Unnamed donor"}
                    </p>
                    <p className="truncate text-[11px] text-on-surface-variant">
                      {post.email || "—"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-container px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                    {post.bloodGroup || "—"}
                  </span>
                </div>
                <div className="flex flex-col text-[11px] leading-snug text-on-surface-variant">
                  <span className="truncate font-medium text-foreground">
                    {post.upazila || "—"}
                  </span>
                  <span className="truncate">{post.district || "—"}</span>
                </div>
                <p className="text-[11px] leading-snug text-on-surface-variant">
                  Available: {post.availableTime || "—"} · Posted{" "}
                  {formatDhakaDate(post.createdAt)}
                </p>
                <Link
                  href={`/live-availability/${encodeURIComponent(post.id)}`}
                  className="mt-auto inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary/10 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  View Details
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
