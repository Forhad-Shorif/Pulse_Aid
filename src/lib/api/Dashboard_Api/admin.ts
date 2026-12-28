import { apiFetch, apiFetchPage } from "@/lib/api/client";
import type { VolunteerAnalytics } from "@/lib/types/admin-analytics";
import type { AdminUser, AdminUserDetail } from "@/lib/types/admin-user";
import type { PagedResult } from "@/lib/types/api-response";
import type { AssignableRole } from "@/lib/types/auth-user";
import type { BloodRequest, RequestStatus } from "@/lib/types/blood-request";
import type { MessageThread } from "@/lib/types/message-thread";

import {
  asRecord,
  getId,
  mapList,
  pick,
  toPagedResult,
  toThread,
  withQuery,
} from "./shared";
import { toBloodRequest } from "./donor";
import { toStaffAnalytics } from "./volunteer";

// Admin-only user management, dashboard aggregate, request moderation and
// camp/announcement status controls (Docs/06). Backend enforces admin role.

type RawRecord = Record<string, unknown>;

export const toAdminUser = (raw: RawRecord): AdminUser => ({
  id: getId(raw),
  name: pick(raw, "name"),
  email: pick(raw, "email"),
  bloodGroup: pick(raw, "bloodGroup"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  role: (pick(raw, "role") || "donors").toLowerCase(),
  status: (pick(raw, "status") || "blocked").toLowerCase(),
  isProtected: raw.isProtected === true,
});

// Maps the admin detail response into the read-only user info contract.
export const toAdminUserDetail = (raw: RawRecord): AdminUserDetail => ({
  ...toAdminUser(raw),
  image: pick(raw, "image") || null,
  phone: pick(raw, "phone") || null,
  donorSearchConsent: raw.donorSearchConsent === true,
  createdAt: pick(raw, "createdAt") || null,
  profileUpdatedAt: pick(raw, "profileUpdatedAt") || null,
});

// Admin-only read-only lookup for one user's profile info page.
export async function getAdminUserDetail(
  userId: string,
  signal: AbortSignal,
): Promise<AdminUserDetail> {
  const data = await apiFetch<unknown>(
    `/admin/users/${encodeURIComponent(userId)}`,
    { signal },
  );
  return toAdminUserDetail(asRecord(data));
}

export async function getAdminUsers(
  filters: {
    status?: string;
    role?: AssignableRole;
    search?: string;
    page?: number;
    limit?: number;
  },
  signal: AbortSignal,
): Promise<PagedResult<AdminUser>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/admin/users", { ...filters, limit: filters.limit ?? 8 }),
    { signal },
  );
  return toPagedResult(data, meta, toAdminUser);
}

export async function updateUserStatus(
  userId: string,
  status: "active" | "blocked",
) {
  return apiFetch<unknown>(`/admin/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export async function updateUserRole(userId: string, role: AssignableRole) {
  return apiFetch<unknown>(`/admin/users/${encodeURIComponent(userId)}/role`, {
    method: "PATCH",
    body: { role },
  });
}

export async function getAdminAnalytics(
  range: "day" | "week" | "month",
  signal: AbortSignal,
): Promise<VolunteerAnalytics> {
  const data = await apiFetch<unknown>(
    withQuery("/analytics/admin", { range }),
    { signal },
  );
  return toStaffAnalytics(asRecord(data), range);
}

export async function getAdminRequests(
  filters: {
    status?: string;
    bloodGroup?: string;
    district?: string;
    search?: string;
    page?: number;
    limit?: number;
  },
  signal: AbortSignal,
): Promise<PagedResult<BloodRequest>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/admin/requests", { ...filters, limit: filters.limit ?? 8 }),
    { signal },
  );
  return toPagedResult(data, meta, toBloodRequest);
}

// Admin can manage request status through the audited admin endpoint.
export async function updateAdminRequestStatus(
  requestId: string,
  status: RequestStatus,
) {
  return apiFetch<unknown>(`/admin/requests/${encodeURIComponent(requestId)}`, {
    method: "PATCH",
    body: { status },
  });
}

export async function deleteAdminRequest(requestId: string) {
  return apiFetch<unknown>(`/admin/requests/${encodeURIComponent(requestId)}`, {
    method: "DELETE",
  });
}

export async function updateAdminCampStatus(campId: string, status: string) {
  return apiFetch<unknown>(
    `/admin/blood-camps/${encodeURIComponent(campId)}/status`,
    { method: "PATCH", body: { status } },
  );
}

export async function updateAdminAnnouncementStatus(
  announcementId: string,
  status: string,
) {
  return apiFetch<unknown>(
    `/admin/announcements/${encodeURIComponent(announcementId)}/status`,
    { method: "PATCH", body: { status } },
  );
}

// Admin inbox: only admin-directed/escalated participant threads from the
// restricted admin endpoint, never unrestricted donor conversations.
export async function getAdminMessageThreads(
  signal: AbortSignal,
): Promise<MessageThread[]> {
  const data = await apiFetch<unknown>(
    withQuery("/admin/messages", { limit: 50 }),
    { signal },
  );
  return mapList(data, toThread);
}

// Admin starts or continues a direct conversation with one active volunteer.
export async function createAdminVolunteerThread(body: {
  volunteerId: string;
  subject: string;
  message: string;
}): Promise<MessageThread> {
  const data = await apiFetch<unknown>("/admin/messages/threads", {
    method: "POST",
    body,
  });
  return toThread(asRecord(data));
}
