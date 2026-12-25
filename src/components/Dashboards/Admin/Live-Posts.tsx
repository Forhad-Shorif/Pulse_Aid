"use client";

import Link from "next/link";
import { Eye, HeartPulse } from "lucide-react";

import {
  dashboardCardClass,
  EmptyState,
  ErrorState,
  formatDhakaDate,
  LoadingPanel,
  PageHeader,
} from "@/components/Dashboards/DashboardUi";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getPublicAvailability } from "@/lib/api/Dashboard_Api";
import type { PublicAvailabilityPost } from "@/lib/types/availability";

// Combines the donor's free-text area with upazila/district for one read-only line.
function locationLabel(post: PublicAvailabilityPost): string {
  return [post.area, post.upazila, post.district].filter(Boolean).join(", ") || "—";
}

// What: admin list of active live donor availability posts.
// Why: admins need a quick read-only view of live posts with a detail link.
// How: reuses the public availability API and links each row to the existing
// public detail page; no backend or extra admin logic needed.
export function AdminLivePosts() {
  const query = useApiQuery("admin:live-posts", (signal) =>
    getPublicAvailability({ limit: 50 }, signal),
  );
  const posts = query.data?.items ?? [];

  return (
    <>
      <PageHeader
        icon={HeartPulse}
        title="Live Posts"
        description="View active donor availability posts and open any post to see full details."
      />

      {query.isLoading && !query.data ? (
        <LoadingPanel rows={5} />
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.refetch} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No live availability posts"
          description="Active donor availability posts will appear here."
        />
      ) : (
        <section className={`${dashboardCardClass} flex flex-col overflow-hidden`}>
          <div className="hidden overflow-x-auto md:block">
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
                    <td className="px-4 py-3 text-xs text-on-surface-variant">
                      {locationLabel(post)}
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

          {/* Mobile cards */}
          <ul className="flex flex-col divide-y divide-outline-variant md:hidden">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {post.name || "Unnamed donor"}
                    </p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {post.email || "—"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    {post.bloodGroup || "—"}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  {locationLabel(post)}
                </p>
                <p className="text-xs text-on-surface-variant">
                  Available: {post.availableTime || "—"} · Posted{" "}
                  {formatDhakaDate(post.createdAt)}
                </p>
                <Link
                  href={`/live-availability/${encodeURIComponent(post.id)}`}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary/10 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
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
