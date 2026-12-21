import { apiFetch, apiFetchPage } from "@/lib/api/client";
import type { Announcement } from "@/lib/types/announcement";
import type { BloodCamp } from "@/lib/types/blood-camp";
import type { RequestStatus } from "@/lib/types/blood-request";
import type { VolunteerAnalytics } from "@/lib/types/admin-analytics";

import {
  asRecord,
  signalOption,
  toAnnouncement,
  toCamp,
  toPagedResult,
  toStaffAnalytics,
  withQuery,
} from "./shared";

// Volunteer-owned camps, notices, request transitions and dashboard aggregate.
// Backend ownership and workflow rules remain authoritative (Docs/05).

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
