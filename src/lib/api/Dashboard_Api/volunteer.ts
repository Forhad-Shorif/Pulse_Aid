import { apiFetch, apiFetchPage } from "@/lib/api/client";
import type { Announcement } from "@/lib/types/announcement";
import type { BloodCamp } from "@/lib/types/blood-camp";
import type { RequestStatus } from "@/lib/types/blood-request";
import type { VolunteerAnalytics } from "@/lib/types/admin-analytics";

import {
  asRecord,
  getId,
  normalizeStatus,
  pick,
  signalOption,
  text,
  toPagedResult,
  withQuery,
} from "./shared";

// Volunteer-owned camps, notices, request transitions and dashboard aggregate.
// Backend ownership and workflow rules remain authoritative (Docs/05).

type RawRecord = Record<string, unknown>;

// ─── Camps + announcements ──────────────────────────────────────────────────

export const toCamp = (raw: RawRecord): BloodCamp => {
  const groups = raw.priorityGroups ?? raw.targetGroups ?? raw.bloodGroups;
  const priorityGroups: string[] | "all" =
    groups === "all"
      ? "all"
      : Array.isArray(groups)
        ? groups.map((group) => text(group)).filter(Boolean)
        : [];
  const targetGroups =
    groups === "all"
      ? "All Groups"
      : Array.isArray(groups)
        ? groups.map((group) => text(group)).filter(Boolean).join(", ")
        : text(groups);

  return {
    id: getId(raw),
    title: pick(raw, "title", "campTitle", "name"),
    district: pick(raw, "district"),
    upazila: pick(raw, "upazila"),
    venue: pick(raw, "venue", "hospitalVenue", "hospitalName"),
    date: pick(raw, "date", "campDate", "startDate"),
    startTime: pick(raw, "startTime"),
    endTime: pick(raw, "endTime"),
    priorityGroups,
    targetGroups,
    instructions: pick(raw, "instructions", "details"),
    status: normalizeStatus(pick(raw, "status")) || "upcoming",
  };
};

export const toAnnouncement = (raw: RawRecord): Announcement => {
  const author = asRecord(raw.author ?? raw.createdBy);

  return {
    id: getId(raw),
    title: pick(raw, "title"),
    category: pick(raw, "category") || "general_update",
    priority: (pick(raw, "priority") || "normal").toLowerCase(),
    details: pick(raw, "body", "details", "description", "message"),
    publishedAt: pick(raw, "publishAt", "publishedAt", "createdAt", "date"),
    authorName: pick(raw, "authorName") || pick(author, "name"),
    status: normalizeStatus(pick(raw, "status")) || "published",
  };
};

// Public donor-facing camp list; only published/upcoming camps are served.
export async function getPublishedCamps(
  signal: AbortSignal,
): Promise<BloodCamp[]> {
  const { data } = await apiFetchPage<unknown>(
    "/blood-camps",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toCamp).items;
}

// Public donor-facing announcement list; only active notices are served.
export async function getPublishedAnnouncements(
  signal: AbortSignal,
): Promise<Announcement[]> {
  const { data } = await apiFetchPage<unknown>(
    "/announcements",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toAnnouncement).items;
}

// ─── Staff analytics (shared by volunteer + admin dashboards) ───────────────

// Parses the shared staff aggregate payload into the typed dashboard shape.
export function toStaffAnalytics(
  raw: unknown,
  fallbackRange: "day" | "week" | "month",
): VolunteerAnalytics {
  const data = asRecord(raw);
  const totals = asRecord(data.totals);
  const statuses = asRecord(data.statusCounts);
  const numberValue = (value: unknown): number => {
    const parsed = Number(value);
    return typeof value !== "boolean" && Number.isFinite(parsed) ? parsed : 0;
  };
  const groups = Array.isArray(data.pendingByGroup) ? data.pendingByGroup : [];
  const trend = Array.isArray(data.trend) ? data.trend : [];

  return {
    range:
      data.range === "day" || data.range === "week" || data.range === "month"
        ? data.range
        : fallbackRange,
    totals: {
      totalDonors: numberValue(totals.totalDonors),
      totalFunding: numberValue(totals.totalFunding),
      totalRequests: numberValue(totals.totalRequests),
    },
    statusCounts: {
      pending: numberValue(statuses.pending),
      inprogress: numberValue(statuses.inprogress),
      done: numberValue(statuses.done),
      canceled: numberValue(statuses.canceled),
    },
    pendingByGroup: groups.map((entry) => {
      const group = asRecord(entry);
      return {
        bloodGroup: pick(group, "bloodGroup", "group", "label"),
        count: numberValue(group.count),
      };
    }),
    trend: trend.map((entry) => {
      const bucket = asRecord(entry);
      return {
        label: pick(bucket, "label", "bucket"),
        count: numberValue(bucket.count),
      };
    }),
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
  const { data } = await apiFetchPage<unknown>(
    withQuery("/blood-camps/mine", { status }),
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toCamp).items;
}

export async function createBloodCamp(
  body: Record<string, string | string[]>,
) {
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
  const { data } = await apiFetchPage<unknown>(
    "/announcements/mine",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toAnnouncement).items;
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
    signalOption(signal),
  );
  return toStaffAnalytics(asRecord(data), range);
}
