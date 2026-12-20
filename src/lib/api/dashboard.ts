import {
  apiFetch,
  apiFetchPage,
} from "@/lib/api/client";
import type { AdminAnalytics, VolunteerAnalytics } from "@/lib/types/admin-analytics";
import type { AdminUser } from "@/lib/types/admin-user";
import type { Announcement } from "@/lib/types/announcement";
import type {
  AvailabilityPost,
  PublicAvailabilityPost,
} from "@/lib/types/availability";
import type {
  ApiMeta,
  PagedResult,
  PaginationMeta,
} from "@/lib/types/api-response";
import type { BloodCamp } from "@/lib/types/blood-camp";
import type { BloodRequest, RequestStatus } from "@/lib/types/blood-request";
import type { DonationRecord } from "@/lib/types/donation";
import type { MessageThread } from "@/lib/types/message-thread";
import type { RegisteredDonor } from "@/lib/types/public-directory";
import type { ReportRecord } from "@/lib/types/report";
import type { Review, ReviewRole } from "@/lib/types/review";
import type { UserProfile } from "@/lib/types/user-profile";

// Shared dashboard DTOs and thin request functions.
// Endpoint families come from Docs/06; exact query/body fields stay mirrored
// here so backend contract changes only touch this file. Every page reads the
// normalized shapes below instead of raw backend records.

type RawRecord = Record<string, unknown>;

const asRecord = (value: unknown): RawRecord =>
  value && typeof value === "object" ? (value as RawRecord) : {};

const text = (value: unknown): string =>
  typeof value === "string"
    ? value
    : typeof value === "number"
    ? String(value)
    : "";

const pick = (record: RawRecord, ...keys: string[]): string => {
  for (const key of keys) {
    const value = text(record[key]);
    if (value) return value;
  }
  return "";
};

const normalizeStatus = (value: string): string =>
  value.trim().toLowerCase().replace(/[\s-]+/g, "_");

const toMeta = (meta: ApiMeta | undefined, count: number): PaginationMeta => {
  const page = Number(meta?.page);
  const limit = Number(meta?.limit);
  const total = Number(meta?.total);
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : Math.max(count, 10);

  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: safeLimit,
    total: Number.isFinite(total) && total >= 0 ? total : count,
  };
};

// What: normalizes list responses whether the backend returns `data: [...]`
// with top-level `meta`, or `data: { items: [...], meta }`.
// Why: components should always receive one pagination shape.
// How: unwraps array/items/results and maps fields through the adapter.
function toPagedResult<T>(
  payload: unknown,
  meta: ApiMeta | undefined,
  mapItem: (record: RawRecord) => T,
): PagedResult<T> {
  const record = asRecord(payload);
  const rawItems = Array.isArray(payload)
    ? payload
    : Array.isArray(record.items)
      ? record.items
      : Array.isArray(record.results)
        ? record.results
        : [];
  const embeddedMeta = asRecord(record.meta);
  const mergedMeta: ApiMeta = {
    page: meta?.page ?? (embeddedMeta.page as number | undefined),
    limit: meta?.limit ?? (embeddedMeta.limit as number | undefined),
    total: meta?.total ?? (embeddedMeta.total as number | undefined),
  };
  const items = rawItems.map((item) => mapItem(asRecord(item)));

  return {
    items,
    meta: toMeta(
      Object.values(mergedMeta).some((value) => value !== undefined)
        ? mergedMeta
        : undefined,
      items.length,
    ),
  };
}

const getId = (record: RawRecord): string => pick(record, "id", "_id");

const toBloodRequest = (raw: RawRecord): BloodRequest => {
  const donor = asRecord(raw.donor ?? raw.assignedDonor);
  const requester = asRecord(raw.requester);

  return {
    id: getId(raw),
    recipientName: pick(raw, "recipientName", "patientName", "recipient"),
    requesterName: pick(raw, "requesterName") || pick(requester, "name"),
    requesterEmail: pick(raw, "requesterEmail") || pick(requester, "email"),
    bloodGroup: pick(raw, "bloodGroup", "group"),
    district: pick(raw, "recipientDistrict", "district"),
    upazila: pick(raw, "recipientUpazila", "upazila"),
    hospitalName: pick(raw, "hospitalName", "hospital"),
    fullAddress: pick(raw, "fullAddress", "address"),
    donationDate: pick(raw, "donationDate", "date"),
    donationTime: pick(raw, "donationTime", "time"),
    requestMessage: pick(raw, "requestMessage", "message", "note"),
    status: normalizeStatus(pick(raw, "status")) || "pending",
    donorName: pick(raw, "donorName") || pick(donor, "name"),
    donorEmail: pick(raw, "donorEmail") || pick(donor, "email"),
    donorPhone: pick(raw, "donorPhone") || pick(donor, "phone"),
    createdAt: pick(raw, "createdAt"),
  };
};

const toRegisteredDonor = (raw: RawRecord): RegisteredDonor => ({
  id: getId(raw),
  name: pick(raw, "name"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  image: pick(raw, "image") || null,
});

const toAvailabilityPost = (raw: RawRecord): AvailabilityPost => {
  const status = normalizeStatus(pick(raw, "status"));
  return {
    id: getId(raw),
    bloodGroup: pick(raw, "bloodGroup", "group"),
    availableTime: pick(raw, "availableTime", "availableText", "window"),
    district: pick(raw, "district"),
    upazila: pick(raw, "upazila"),
    area: pick(raw, "area"),
    phone: pick(raw, "phone", "contactPhone"),
    email: pick(raw, "email", "contactEmail"),
    note: pick(raw, "note"),
    status: status === "paused" ? "paused" : "active",
    consentToShowContact: raw.consentToShowContact === true,
    createdAt: pick(raw, "createdAt"),
    updatedAt: pick(raw, "updatedAt"),
  };
};

const toPublicAvailabilityPost = (raw: RawRecord): PublicAvailabilityPost => ({
  id: getId(raw),
  name: pick(raw, "name", "donorName"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  availableTime: pick(raw, "availableTime", "availableText", "window"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  area: pick(raw, "area"),
  phone: pick(raw, "phone", "contactPhone"),
  email: pick(raw, "email", "contactEmail"),
  note: pick(raw, "note"),
  status: normalizeStatus(pick(raw, "status")) === "paused" ? "paused" : "active",
  createdAt: pick(raw, "createdAt"),
  updatedAt: pick(raw, "updatedAt"),
});

const toDonation = (raw: RawRecord): DonationRecord => {
  const request = asRecord(raw.request ?? raw.donationRequest);

  return {
    id: getId(raw),
    requestId: pick(raw, "requestId") || getId(request),
    recipientName:
      pick(raw, "recipientName") || pick(request, "recipientName", "patientName"),
    hospitalName:
      pick(raw, "hospitalName", "hospital") || pick(request, "hospitalName", "hospital"),
    address: pick(raw, "address") || pick(request, "fullAddress", "address"),
    requesterName: pick(raw, "requesterName") || pick(request, "requesterName"),
    donationDate:
      pick(raw, "donationDate", "date") || pick(request, "donationDate", "date"),
    donationTime:
      pick(raw, "donationTime", "time") || pick(request, "donationTime", "time"),
    bloodGroup:
      pick(raw, "bloodGroup", "group") || pick(request, "bloodGroup", "group"),
    status: normalizeStatus(pick(raw, "status")) || "in_progress",
  };
};

const toCamp = (raw: RawRecord): BloodCamp => {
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

const toAnnouncement = (raw: RawRecord): Announcement => {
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

const toAdminUser = (raw: RawRecord): AdminUser => ({
  id: getId(raw),
  name: pick(raw, "name", "fullName"),
  email: pick(raw, "email"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  role: (pick(raw, "role") || "donor").toLowerCase(),
  status: (pick(raw, "status", "accountStatus") || "active").toLowerCase(),
});

const toThread = (raw: RawRecord): MessageThread => {
  const rawMessages = Array.isArray(raw.messages)
    ? raw.messages
    : Array.isArray(raw.replies)
      ? raw.replies
      : [];

  return {
    id: getId(raw),
    subject: pick(raw, "subject", "topic", "title") || "Conversation",
    updatedAt: pick(raw, "updatedAt", "lastMessageAt", "createdAt"),
    status: normalizeStatus(pick(raw, "status")) || "open",
    messages: rawMessages.map((entry) => {
      const message = asRecord(entry);
      const sender = asRecord(message.sender);
      return {
        id: getId(message),
        senderName: pick(message, "senderName") || pick(sender, "name"),
        senderRole: (pick(message, "senderRole") || pick(sender, "role")).toLowerCase(),
        body: pick(message, "body", "message", "text", "content"),
        createdAt: pick(message, "createdAt"),
      };
    }),
  };
};

const toReport = (raw: RawRecord): ReportRecord => {
  const reported = asRecord(raw.reportedPerson ?? raw.reportedUser);
  const details = pick(raw, "details", "description");
  return {
    id: getId(raw),
    reportedPerson:
      pick(raw, "reportedPersonName", "reportedPerson", "targetId") ||
      pick(reported, "name", "email") ||
      "Unknown account",
    issue: pick(raw, "issue") || details,
    details,
    reporterName: pick(raw, "reporterName", "submittedBy"),
    status: normalizeStatus(pick(raw, "status")) || "submitted",
    createdAt: pick(raw, "createdAt"),
  };
};

const toProfile = (raw: RawRecord): UserProfile => ({
  id: getId(raw),
  name: pick(raw, "name", "fullName"),
  email: pick(raw, "email"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  lastDonationDate: pick(raw, "lastDonationDate"),
  phone: pick(raw, "phone", "phoneNumber"),
  donorAvailability: pick(raw, "donorAvailability", "availability"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  avatarUrl: pick(raw, "avatarUrl", "image", "imageUrl"),
  role: (pick(raw, "role") || "donor").toLowerCase(),
  isBlocked:
    raw.isBlocked === true ||
    normalizeStatus(pick(raw, "status", "accountStatus")) === "blocked",
  donorSearchConsent: raw.donorSearchConsent === true,
});

// Builds `/path?k=v` while dropping empty and undefined query values.
function withQuery(
  path: string,
  params: Record<string, string | number | boolean | undefined | null> = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const serialized = String(value).trim();
    if (!serialized) continue;
    search.set(key, serialized);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

const signalOption = (signal: AbortSignal) => ({ signal });

// ─── Profile ────────────────────────────────────────────────────────────────

export async function getProfile(signal: AbortSignal): Promise<UserProfile> {
  const data = await apiFetch<unknown>("/users/me/profile", signalOption(signal));
  return toProfile(asRecord(data));
}

export async function updateProfile(
  body: Record<string, string | boolean>,
): Promise<UserProfile> {
  const data = await apiFetch<unknown>("/users/me/profile", {
    method: "PATCH",
    body,
  });
  return toProfile(asRecord(data));
}

// ─── Requests ───────────────────────────────────────────────────────────────

type RequestFilters = {
  status?: string;
  bloodGroup?: string;
  district?: string;
  search?: string;
  page?: number;
  limit?: number;
};

export async function getMyRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<PagedResult<BloodRequest>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests/mine", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toBloodRequest);
}

export async function getAllRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<PagedResult<BloodRequest>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toBloodRequest);
}

// What: fetches one blood request by id for the public detail page.
// Why: the list payload is paginated/limited and cannot reliably resolve a
// shared deep link when the request is no longer on page 1.
// How: calls the REST resource child `/requests/:id` and reuses the same
// defensive DTO adapter as list items (accepts direct or `{ request }` data).
export async function getRequestById(
  requestId: string,
  signal: AbortSignal,
): Promise<BloodRequest> {
  const data = await apiFetch<unknown>(
    `/requests/${encodeURIComponent(requestId)}`,
    signalOption(signal),
  );
  const raw = asRecord(data);
  const record = raw.request ? asRecord(raw.request) : raw;
  return toBloodRequest(record);
}

export async function createBloodRequest(body: Record<string, string>) {
  return apiFetch<unknown>("/requests", { method: "POST", body });
}

export async function updateBloodRequest(
  requestId: string,
  body: Record<string, string>,
) {
  return apiFetch<unknown>(`/requests/${encodeURIComponent(requestId)}`, {
    method: "PATCH",
    body,
  });
}

export async function acceptRequest(requestId: string) {
  return apiFetch<unknown>(
    `/requests/${encodeURIComponent(requestId)}/accept`,
    { method: "POST" },
  );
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

export async function deleteBloodRequest(requestId: string) {
  return apiFetch<unknown>(`/requests/${encodeURIComponent(requestId)}`, {
    method: "DELETE",
  });
}

// ─── Donations ──────────────────────────────────────────────────────────────

export async function getMyDonations(
  filters: { status?: string; page?: number; limit?: number },
  signal: AbortSignal,
): Promise<PagedResult<DonationRecord>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/donations/mine", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toDonation);
}

export async function cancelDonationCommitment(donationId: string) {
  return apiFetch<unknown>(
    `/donations/${encodeURIComponent(donationId)}/status`,
    { method: "PATCH", body: { status: "canceled" } },
  );
}

// ─── Availability ─────────────────────────────────────────────────────────

export async function getMyAvailability(
  signal: AbortSignal,
): Promise<AvailabilityPost[]> {
  const data = await apiFetch<unknown>(
    "/availability/my",
    signalOption(signal),
  );
  return Array.isArray(data)
    ? data.map((item) => toAvailabilityPost(asRecord(item)))
    : [];
}

export async function createAvailability(
  body: Record<string, string | boolean>,
): Promise<AvailabilityPost> {
  const data = await apiFetch<unknown>("/availability", {
    method: "POST",
    body,
  });
  return toAvailabilityPost(asRecord(data));
}

export async function updateAvailability(
  availabilityId: string,
  body: Record<string, string | boolean>,
): Promise<AvailabilityPost> {
  const data = await apiFetch<unknown>(
    `/availability/${encodeURIComponent(availabilityId)}`,
    { method: "PATCH", body },
  );
  return toAvailabilityPost(asRecord(data));
}

export async function deleteAvailability(availabilityId: string) {
  return apiFetch<unknown>(
    `/availability/${encodeURIComponent(availabilityId)}`,
    { method: "DELETE" },
  );
}

type PublicAvailabilityFilters = {
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  includeCompatible?: boolean;
  page?: number;
  limit?: number;
};

// Public registered donor search; only consented active donors with safe
// fields (no phone/email) are returned by the backend.
export async function getRegisteredDonors(
  filters: PublicAvailabilityFilters,
  signal: AbortSignal,
): Promise<PagedResult<RegisteredDonor>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/donors/search", { ...filters, limit: filters.limit ?? 50 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toRegisteredDonor);
}

// Public live directory; only active, consent-shared posts come back.
export async function getPublicAvailability(
  filters: PublicAvailabilityFilters,
  signal: AbortSignal,
): Promise<PagedResult<PublicAvailabilityPost>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/availability", { ...filters, limit: filters.limit ?? 50 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toPublicAvailabilityPost);
}

// Public detail for one live availability post by shareable id.
export async function getPublicAvailabilityById(
  availabilityId: string,
  signal: AbortSignal,
): Promise<PublicAvailabilityPost> {
  const data = await apiFetch<unknown>(
    `/availability/${encodeURIComponent(availabilityId)}`,
    signalOption(signal),
  );
  return toPublicAvailabilityPost(asRecord(data));
}

// ─── Blood camps ────────────────────────────────────────────────────────────

export async function getPublishedCamps(
  signal: AbortSignal,
): Promise<BloodCamp[]> {
  const { data } = await apiFetchPage<unknown>(
    "/blood-camps",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toCamp).items;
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

// ─── Announcements ──────────────────────────────────────────────────────────

export async function getPublishedAnnouncements(
  signal: AbortSignal,
): Promise<Announcement[]> {
  const { data } = await apiFetchPage<unknown>(
    "/announcements",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toAnnouncement).items;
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

// ─── Admin users & analytics ────────────────────────────────────────────────

export async function getAdminUsers(
  filters: {
    status?: string;
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  },
  signal: AbortSignal,
): Promise<PagedResult<AdminUser>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/admin/users", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPagedResult(data, meta, toAdminUser);
}

export async function updateUserStatus(userId: string, status: "active" | "blocked") {
  return apiFetch<unknown>(`/admin/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export async function updateUserRole(
  userId: string,
  role: "donor" | "volunteer" | "admin",
) {
  return apiFetch<unknown>(`/admin/users/${encodeURIComponent(userId)}/role`, {
    method: "PATCH",
    body: { role },
  });
}

export async function getAdminAnalytics(
  range: "day" | "week" | "month",
  signal: AbortSignal,
): Promise<AdminAnalytics> {
  const data = asRecord(
    await apiFetch<unknown>(
      withQuery("/analytics/admin", { range }),
      signalOption(signal),
    ),
  );
  const totals = asRecord(data.totals ?? data);
  const numberOrNull = (value: unknown): number | null => {
    const parsed = Number(value);
    return typeof value !== "boolean" && Number.isFinite(parsed) ? parsed : null;
  };
  const rawGroups = Array.isArray(data.pendingByGroup)
    ? data.pendingByGroup
    : Array.isArray(data.pendingByBloodGroup)
      ? data.pendingByBloodGroup
      : [];

  return {
    totalDonors: numberOrNull(totals.totalDonors),
    totalFunding: numberOrNull(totals.totalFunding ?? totals.totalFunds),
    totalRequests: numberOrNull(totals.totalRequests ?? totals.totalBloodRequests),
    pendingByGroup: rawGroups.map((entry) => {
      const group = asRecord(entry);
      return {
        bloodGroup: pick(group, "bloodGroup", "group", "label"),
        count: numberOrNull(group.count) ?? 0,
      };
    }),
  };
}

// ─── Messages ───────────────────────────────────────────────────────────────

export async function getMessageThreads(
  signal: AbortSignal,
): Promise<MessageThread[]> {
  const { data } = await apiFetchPage<unknown>(
    "/messages/threads",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toThread).items;
}

export async function createMessageThread(body: {
  subject: string;
  message: string;
  recipientPolicy: string;
}) {
  return apiFetch<unknown>("/messages/threads", { method: "POST", body });
}

export async function replyToThread(threadId: string, message: string) {
  return apiFetch<unknown>(
    `/messages/threads/${encodeURIComponent(threadId)}/messages`,
    { method: "POST", body: { body: message } },
  );
}

export async function markThreadReviewed(threadId: string) {
  return apiFetch<unknown>(
    `/messages/threads/${encodeURIComponent(threadId)}/close`,
    { method: "PATCH" },
  );
}

// ─── Reports ────────────────────────────────────────────────────────────────

// Donors read their own submitted history; volunteers/admins read the review
// queue. Both endpoints return the same safe report DTO shape.
export async function getReports(
  signal: AbortSignal,
  scope: "my" | "queue" = "queue",
): Promise<ReportRecord[]> {
  const { data } = await apiFetchPage<unknown>(
    scope === "my" ? "/reports/my" : "/reports/queue",
    signalOption(signal),
  );
  return toPagedResult(data, undefined, toReport).items;
}

export async function createReport(body: {
  reportedPerson: string;
  issue: string;
  details: string;
}) {
  return apiFetch<unknown>("/reports", { method: "POST", body });
}

export async function applyReportAction(
  reportId: string,
  action: "verify" | "dismiss" | "resolve" | "escalate",
) {
  return apiFetch<unknown>(
    `/reports/${encodeURIComponent(reportId)}/review`,
    { method: "PATCH", body: { action } },
  );
}

// Volunteer dashboard aggregate (totals, status counts, pending chart, trend).
export async function getVolunteerAnalytics(
  range: "day" | "week" | "month",
  signal: AbortSignal,
): Promise<VolunteerAnalytics> {
  const data = asRecord(
    await apiFetch<unknown>(
      withQuery("/analytics/volunteer", { range }),
      signalOption(signal),
    ),
  );
  const totals = asRecord(data.totals);
  const statuses = asRecord(data.statusCounts);
  const numberValue = (value: unknown): number => {
    const parsed = Number(value);
    return typeof value !== "boolean" && Number.isFinite(parsed) ? parsed : 0;
  };
  const groups = Array.isArray(data.pendingByGroup) ? data.pendingByGroup : [];
  const trend = Array.isArray(data.trend) ? data.trend : [];

  return {
    range: data.range === "day" || data.range === "month" ? data.range : "week",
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

// ─── Public Home Reviews ────────────────────────────────────────────────────

// Maps backend role spellings to the three public review filter groups.
const toReviewRole = (value: string): ReviewRole => {
  const role = normalizeStatus(value);
  if (role.startsWith("donor")) return "donor";
  if (role.includes("recipient") || role.includes("patient") || role.includes("family")) {
    return "recipient";
  }
  if (role.startsWith("volunteer")) return "volunteer";
  return "other";
};

// Normalizes one public review record; returns null for non-approved records.
const toReview = (raw: RawRecord, index: number): Review | null => {
  const status = normalizeStatus(pick(raw, "status", "moderationStatus"));
  if (status && !["approved", "published", "active"].includes(status)) {
    return null;
  }

  const parsedRating = Number(raw.rating);
  const rating =
    Number.isFinite(parsedRating) && parsedRating > 0
      ? Math.min(5, Math.round(parsedRating))
      : 0;

  return {
    id: getId(raw) || `review-${index}`,
    name: pick(raw, "name", "reviewerName", "authorName", "userName") || "PulseAid community member",
    role: toReviewRole(pick(raw, "role", "reviewerRole", "authorRole")),
    district: pick(raw, "district", "location", "area"),
    bloodGroup: pick(raw, "bloodGroup", "blood_group", "group"),
    rating,
    text: pick(raw, "review", "text", "message", "comment", "details"),
    createdAt: pick(raw, "createdAt", "date", "publishedAt"),
  };
};

// What: fetches only approved community reviews for the public home page.
// Why: public social proof must come from the moderation-backed API, never seeds.
// How: calls `/reviews`, handles either an array or paged `{ items }` payload,
// and drops any record whose status is not approved/published.
export async function getApprovedReviews(
  signal: AbortSignal,
): Promise<Review[]> {
  const { data } = await apiFetchPage<unknown>("/reviews", signalOption(signal));
  const record = asRecord(data);
  const list = Array.isArray(data)
    ? data
    : Array.isArray(record.items)
      ? record.items
      : Array.isArray(record.reviews)
        ? record.reviews
        : [];

  return list
    .map((entry, index) => toReview(asRecord(entry), index))
    .filter((entry): entry is Review => entry !== null);
}

// What: submits a home-page community review to the backend moderation queue.
// Why: submitted stories must only appear after moderation approves them.
// How: posts the form fields to `/reviews`; errors bubble as ApiError for UI.
export async function submitReview(body: {
  name: string;
  role: ReviewRole;
  district: string;
  bloodGroup: string;
  review: string;
}) {
  return apiFetch<unknown>("/reviews", { method: "POST", body });
}
