import { apiFetch } from "@/lib/api/client";
import type { Announcement } from "@/lib/types/announcement";
import type { BloodCamp } from "@/lib/types/blood-camp";
import type { RequestStatus } from "@/lib/types/blood-request";
import type { VolunteerAnalytics } from "@/lib/types/admin-analytics";

import {
  asRecord,
  getId,
  mapList,
  normalizeStatus,
  pick,
  text,
  withQuery,
} from "./shared";

// Volunteer-owned camps, notices, request transitions and dashboard aggregate.
// Backend ownership and workflow rules remain authoritative (Docs/05).

type RawRecord = Record<string, unknown>;

// ─── Camps + announcements ──────────────────────────────────────────────────

export const toCamp = (raw: RawRecord): BloodCamp => ({
  id: getId(raw),
  title: pick(raw, "title"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  venue: pick(raw, "venue"),
  date: pick(raw, "date"),
  startTime: pick(raw, "startTime"),
  endTime: pick(raw, "endTime"),
  priorityGroups:
    raw.priorityGroups === "all"
      ? "all"
      : Array.isArray(raw.priorityGroups)
      ? raw.priorityGroups.map((group) => text(group)).filter(Boolean)
      : [],
  targetGroups: pick(raw, "targetGroups"),
  instructions: pick(raw, "instructions"),
  status: normalizeStatus(pick(raw, "status")) || "upcoming",
  interestedCount:
    typeof raw.interestedCount === "number" ? raw.interestedCount : 0,
  interested: raw.interested === true,
});

export const toAnnouncement = (raw: RawRecord): Announcement => ({
  id: getId(raw),
  title: pick(raw, "title"),
  category: pick(raw, "category") || "general_update",
  priority: (pick(raw, "priority") || "normal").toLowerCase(),
  details: pick(raw, "body"),
  publishedAt: pick(raw, "publishAt", "createdAt"),
  authorName: pick(raw, "authorName"),
  status: normalizeStatus(pick(raw, "status")) || "published",
});

// Public donor-facing camp list; only published camps are served, and signed-in
// donors receive their own `interested` flag plus total interest count.
export async function getPublishedCamps(
  signal: AbortSignal,
): Promise<BloodCamp[]> {
  const data = await apiFetch<unknown>("/blood-camps", { signal });
  return mapList(data, toCamp);
}

// What: toggles the signed-in donor's interest in one published camp.
// Why: the camp card CTA must persist real attendance interest.
// How: POST adds interest, DELETE removes it; backend enforces donor role.
export async function setCampInterest(campId: string, interested: boolean) {
  return apiFetch<unknown>(
    `/blood-camps/${encodeURIComponent(campId)}/interest`,
    { method: interested ? "POST" : "DELETE" },
  );
}

// Public donor-facing announcement list; only active notices are served.
export async function getPublishedAnnouncements(
  signal: AbortSignal,
): Promise<Announcement[]> {
  const data = await apiFetch<unknown>("/announcements", { signal });
  return mapList(data, toAnnouncement);
}

// ─── Staff analytics (shared by volunteer + admin dashboards) ───────────────

const toCount = (value: unknown): number => {
  const parsed = Number(value);
  return typeof value !== "boolean" && Number.isFinite(parsed) ? parsed : 0;
};

// Parses the shared staff aggregate payload into the typed dashboard shape.
export function toStaffAnalytics(
  raw: unknown,
  fallbackRange: "day" | "week" | "month",
): VolunteerAnalytics {
  const data = asRecord(raw);
  const totals = asRecord(data.totals);
  const statuses = asRecord(data.statusCounts);
  const range = data.range;

  return {
    range:
      range === "day" || range === "week" || range === "month"
        ? range
        : fallbackRange,
    totals: {
      totalDonors: toCount(totals.totalDonors),
      totalFunding: toCount(totals.totalFunding),
      totalRequests: toCount(totals.totalRequests),
    },
    statusCounts: {
      pending: toCount(statuses.pending),
      inprogress: toCount(statuses.inprogress),
      done: toCount(statuses.done),
      canceled: toCount(statuses.canceled),
    },
    pendingByGroup: mapList(data.pendingByGroup, (entry) => ({
      bloodGroup: pick(entry, "bloodGroup"),
      count: toCount(entry.count),
    })),
    trend: mapList(data.trend, (entry) => ({
      label: pick(entry, "label"),
      count: toCount(entry.count),
    })),
  };
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus,
) {
  return apiFetch<unknown>(
    `/requests/${encodeURIComponent(requestId)}/status`,
    { method: "PATCH", body: { status } },
  );
}

export async function getMyCamps(
  status: string | undefined,
  signal: AbortSignal,
): Promise<BloodCamp[]> {
  const data = await apiFetch<unknown>(
    withQuery("/blood-camps/mine", { status }),
    { signal },
  );
  return mapList(data, toCamp);
}

export async function createBloodCamp(body: Record<string, string | string[]>) {
  return apiFetch<unknown>("/blood-camps", { method: "POST", body });
}

export async function updateBloodCamp(
  campId: string,
  body: Record<string, string | string[]>,
) {
  return apiFetch<unknown>(`/blood-camps/${encodeURIComponent(campId)}`, {
    method: "PATCH",
    body,
  });
}

export async function archiveBloodCamp(campId: string) {
  return apiFetch<unknown>(`/blood-camps/${encodeURIComponent(campId)}`, {
    method: "DELETE",
  });
}

export async function getMyAnnouncements(
  signal: AbortSignal,
): Promise<Announcement[]> {
  const data = await apiFetch<unknown>("/announcements/mine", { signal });
  return mapList(data, toAnnouncement);
}

export async function createAnnouncement(body: Record<string, string>) {
  return apiFetch<unknown>("/announcements", { method: "POST", body });
}

export async function updateAnnouncement(
  announcementId: string,
  body: Record<string, string>,
) {
  return apiFetch<unknown>(
    `/announcements/${encodeURIComponent(announcementId)}`,
    { method: "PATCH", body },
  );
}

export async function archiveAnnouncement(announcementId: string) {
  return apiFetch<unknown>(
    `/announcements/${encodeURIComponent(announcementId)}`,
    { method: "DELETE" },
  );
}

// Volunteer dashboard aggregate (totals, status counts, pending chart, trend).
export async function getVolunteerAnalytics(
  range: "day" | "week" | "month",
  signal: AbortSignal,
): Promise<VolunteerAnalytics> {
  const data = await apiFetch<unknown>(
    withQuery("/analytics/volunteer", { range }),
    { signal },
  );
  return toStaffAnalytics(data, range);
}
