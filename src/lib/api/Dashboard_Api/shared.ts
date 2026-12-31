import { apiFetch, apiFetchPage } from "@/lib/api/client";
import type {
  ApiMeta,
  PagedResult,
  PaginationMeta,
} from "@/lib/types/api-response";
import type { ContactMessage } from "@/lib/types/contact-message";
import type { MessageThread } from "@/lib/types/message-thread";
import type { ReportRecord } from "@/lib/types/report";
import type {
  Review,
  ReviewModerationItem,
  ReviewRole,
  ReviewStatus,
} from "@/lib/types/review";
import type { PersonalDetails, UserProfile } from "@/lib/types/user-profile";

// Shared dashboard API helpers and cross-role endpoints. Role-owned endpoints
// and mappers live in donor.ts, volunteer.ts and admin.ts.

type RawRecord = Record<string, unknown>;

export const asRecord = (value: unknown): RawRecord =>
  value && typeof value === "object" ? (value as RawRecord) : {};

export const text = (value: unknown): string =>
  typeof value === "string"
    ? value
    : typeof value === "number"
    ? String(value)
    : "";

export const pick = (record: RawRecord, ...keys: string[]): string => {
  for (const key of keys) {
    const value = text(record[key]);
    if (value) return value;
  }
  return "";
};

export const getId = (record: RawRecord): string =>
  pick(record, "id", "_id");

export const normalizeStatus = (value: string): string =>
  value.trim().toLowerCase().replace(/[\s-]+/g, "_");

// Builds `/path?k=v` while dropping empty and undefined query values.
export function withQuery(
  path: string,
  params: Record<string, string | number | boolean | undefined | null> = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const serialized = String(value).trim();
    if (serialized) search.set(key, serialized);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

// Maps a backend list payload into typed items.
export function mapList<T>(
  payload: unknown,
  mapItem: (record: RawRecord) => T,
): T[] {
  return Array.isArray(payload)
    ? payload.map((item) => mapItem(asRecord(item)))
    : [];
}

// Keeps pagination values valid even when the backend omits meta.
export const toMeta = (
  meta: ApiMeta | undefined,
  count: number,
): PaginationMeta => {
  const page = Number(meta?.page);
  const limit = Number(meta?.limit);
  const total = Number(meta?.total);
  const totalPages = Number(meta?.totalPages);
  const averageRating =
    typeof meta?.averageRating === "number" ? meta.averageRating : null;

  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: Number.isFinite(limit) && limit > 0 ? limit : Math.max(count, 10),
    total: Number.isFinite(total) && total >= 0 ? total : count,
    ...(Number.isFinite(totalPages) && totalPages >= 0
      ? { totalPages }
      : {}),
    averageRating,
  };
};

// Normalizes the standard `{ data: [...], meta }` list envelope.
export function toPagedResult<T>(
  payload: unknown,
  meta: ApiMeta | undefined,
  mapItem: (record: RawRecord) => T,
): PagedResult<T> {
  const items = mapList(payload, mapItem);
  return { items, meta: toMeta(meta, items.length) };
}

// ─── Profile (all signed-in roles) ─────────────────────────────────────────

// Normalizes the optional nested personal-details object from either the own
// profile endpoint or the admin read-only detail endpoint.
export function toPersonalDetails(value: unknown): PersonalDetails | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as RawRecord;
  return {
    profession: pick(raw, "profession"),
    organization: pick(raw, "organization"),
    dateOfBirth: pick(raw, "dateOfBirth"),
    gender: pick(raw, "gender"),
    emergencyContact: pick(raw, "emergencyContact"),
    nationalId: pick(raw, "nationalId"),
    presentAddress: pick(raw, "presentAddress"),
    permanentAddress: pick(raw, "permanentAddress"),
    bio: pick(raw, "bio"),
  };
}

export const toProfile = (raw: RawRecord): UserProfile => ({
  id: getId(raw),
  name: pick(raw, "name"),
  email: pick(raw, "email"),
  bloodGroup: pick(raw, "bloodGroup"),
  lastDonationDate: pick(raw, "lastDonationDate"),
  phone: pick(raw, "phone"),
  donorAvailability: pick(raw, "donorAvailability", "availability"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  avatarUrl: pick(raw, "avatarUrl", "image"),
  role: (pick(raw, "role") || "donor").toLowerCase(),
  isBlocked: raw.isBlocked === true,
  donorSearchConsent: raw.donorSearchConsent === true,
  personalDetails: toPersonalDetails(raw.personalDetails),
});

export async function getProfile(signal: AbortSignal): Promise<UserProfile> {
  const data = await apiFetch<unknown>("/users/me/profile", { signal });
  return toProfile(asRecord(data));
}

export async function updateProfile(
  body: Record<string, unknown>,
): Promise<UserProfile> {
  const data = await apiFetch<unknown>("/users/me/profile", {
    method: "PATCH",
    body,
  });
  return toProfile(asRecord(data));
}

// ─── Messages (all signed-in roles) ────────────────────────────────────────

export const toThread = (raw: RawRecord): MessageThread => {
  const messages = Array.isArray(raw.messages) ? raw.messages : [];

  return {
    id: getId(raw),
    subject: pick(raw, "subject") || "Conversation",
    category: pick(raw, "category"),
    counterpartRole: pick(raw, "counterpartRole"),
    counterpartUserId: pick(raw, "counterpartUserId"),
    counterpartName: pick(raw, "counterpartName"),
    counterpartDistrict: pick(raw, "counterpartDistrict"),
    lastMessageAt: pick(raw, "lastMessageAt") || pick(raw, "updatedAt"),
    updatedAt: pick(raw, "updatedAt"),
    status: normalizeStatus(pick(raw, "status")) || "open",
    messages: messages.map((entry) => {
      const message = asRecord(entry);
      return {
        id: getId(message),
        senderUserId: pick(message, "senderUserId"),
        senderName: pick(message, "senderName"),
        senderRole: pick(message, "senderRole").toLowerCase(),
        body: pick(message, "body"),
        createdAt: pick(message, "createdAt"),
        canDelete: Boolean(message.canDelete),
      };
    }),
  };
};

export async function getMessageThreads(
  signal: AbortSignal,
): Promise<MessageThread[]> {
  const data = await apiFetch<unknown>("/messages/threads", { signal });
  return mapList(data, toThread);
}

export async function createMessageThread(body: {
  subject: string;
  message: string;
  recipientPolicy: string;
}): Promise<MessageThread> {
  const data = await apiFetch<unknown>("/messages/threads", {
    method: "POST",
    body,
  });
  return toThread(asRecord(data));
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

// What: removes one of the caller's own messages from a thread.
// Why: Figma shows a delete control only on the signed-in user's messages.
// How: calls the sender-scoped delete endpoint; backend rejects foreign ids.
export async function deleteThreadMessage(threadId: string, messageId: string) {
  return apiFetch<unknown>(
    `/messages/threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(messageId)}`,
    { method: "DELETE" },
  );
}

// What: deletes a whole conversation and every message inside it.
// Why: Figma provides a conversation-level Delete action for participants.
// How: calls the participant-scoped thread delete endpoint.
export async function deleteMessageThread(threadId: string) {
  return apiFetch<unknown>(
    `/messages/threads/${encodeURIComponent(threadId)}`,
    { method: "DELETE" },
  );
}

// ─── Contact messages (volunteer/admin public inquiry desk) ─────────────────

const toContactMessage = (raw: RawRecord): ContactMessage => ({
  id: getId(raw),
  name: pick(raw, "name"),
  email: pick(raw, "email"),
  message: pick(raw, "message"),
  status: normalizeStatus(pick(raw, "status")) === "reviewed" ? "reviewed" : "new",
  reviewedAt: pick(raw, "reviewedAt") || null,
  createdAt: pick(raw, "createdAt"),
});

// What: loads home-page contact submissions for the volunteer public inbox.
// Why: public inquiries need real backend records instead of Figma samples.
// How: fetches the newest page from `/contact-messages` and maps safe fields.
export async function getContactMessages(
  signal: AbortSignal,
): Promise<ContactMessage[]> {
  const data = await apiFetch<unknown>(
    withQuery("/contact-messages", { limit: 50 }),
    { signal },
  );
  return mapList(data, toContactMessage);
}

// Marks one public inquiry reviewed so volunteers can track handled messages.
export async function markContactMessageReviewed(contactMessageId: string) {
  return apiFetch<unknown>(
    `/contact-messages/${encodeURIComponent(contactMessageId)}/review`,
    { method: "PATCH", body: { status: "reviewed" } },
  );
}

// Soft-deletes one public inquiry from the volunteer review desk.
export async function deleteContactMessage(contactMessageId: string) {
  return apiFetch<unknown>(
    `/contact-messages/${encodeURIComponent(contactMessageId)}`,
    { method: "DELETE" },
  );
}

// ─── Reports (all signed-in roles) ─────────────────────────────────────────

export const toReport = (raw: RawRecord): ReportRecord => ({
  id: getId(raw),
  reportedPerson: pick(raw, "reportedPerson") || "Unknown account",
  issue: pick(raw, "issue"),
  details: pick(raw, "details"),
  reporterName: pick(raw, "reporterName"),
  status: normalizeStatus(pick(raw, "status")) || "submitted",
  createdAt: pick(raw, "createdAt"),
});

// Donors read their own submitted history; volunteers/admins read the review queue.
export async function getReports(
  signal: AbortSignal,
  scope: "my" | "queue" = "queue",
): Promise<ReportRecord[]> {
  const data = await apiFetch<unknown>(
    scope === "my" ? "/reports/my" : "/reports/queue",
    { signal },
  );
  return mapList(data, toReport);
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

// ─── Community Reviews ──────────────────────────────────────────────────────

// Maps backend role spellings to the public review filter groups.
const toReviewRole = (value: string): ReviewRole => {
  const role = normalizeStatus(value);
  if (role.startsWith("donor")) return "donor";
  if (
    role.includes("recipient") ||
    role.includes("patient") ||
    role.includes("family")
  ) {
    return "recipient";
  }
  if (role.startsWith("volunteer")) return "volunteer";
  return "other";
};

// Normalizes shared review fields once for public and moderation records.
const toReviewBase = (raw: RawRecord): Review => {
  const parsedRating = Number(raw.rating);
  const rating =
    Number.isFinite(parsedRating) && parsedRating > 0
      ? Math.min(5, Math.round(parsedRating))
      : 0;

  return {
    id: getId(raw),
    name:
      pick(raw, "name", "reviewerName", "authorName", "userName") ||
      "PulseAid community member",
    role: toReviewRole(pick(raw, "role", "reviewerRole", "authorRole")),
    district: pick(raw, "district", "location", "area"),
    bloodGroup: pick(raw, "bloodGroup", "blood_group", "group"),
    rating,
    text: pick(raw, "review", "text", "message", "comment", "details"),
    likeCount: Math.max(0, Math.round(Number(raw.likeCount) || 0)),
    liked: raw.liked === true,
    canDelete: raw.canDelete === true,
    createdAt: pick(raw, "createdAt", "date", "publishedAt"),
  };
};

// Normalizes one approved public review record; returns null otherwise.
const toReview = (raw: RawRecord): Review | null => {
  const status = normalizeStatus(pick(raw, "status", "moderationStatus"));
  if (status && !["approved", "published", "active"].includes(status)) {
    return null;
  }
  return toReviewBase(raw);
};

// Keeps moderation status bounded even if an unexpected value arrives.
const toModerationStatus = (raw: RawRecord): ReviewStatus => {
  const status = normalizeStatus(pick(raw, "status", "moderationStatus"));
  return status === "approved" || status === "rejected" ? status : "pending";
};

// Keeps all moderation rows, including pending/rejected entries.
const toModerationReview = (raw: RawRecord): ReviewModerationItem => ({
  ...toReviewBase(raw),
  status: toModerationStatus(raw),
  updatedAt: pick(raw, "updatedAt", "createdAt"),
});

// What: fetches paginated approved reviews for home and the public /reviews page.
// Why: public social proof must come from the moderation-backed API, never seeds.
// How: calls `/reviews` with page/limit/role and drops any non-approved record.
export async function getApprovedReviews(
  signal: AbortSignal,
  options: {
    page?: number;
    limit?: number;
    role?: ReviewRole | "all";
    visitorId?: string;
  } = {},
): Promise<PagedResult<Review>> {
  const path = withQuery("/reviews", {
    page: options.page ?? 1,
    limit: options.limit ?? 20,
    role: options.role && options.role !== "all" ? options.role : undefined,
    visitorId: options.visitorId || undefined,
  });
  const { data, meta } = await apiFetchPage<unknown>(path, { signal });
  const items = mapList(data, toReview).filter(
    (entry): entry is Review => entry !== null,
  );
  return { items, meta: toMeta(meta, items.length) };
}

// What: lists all reviews for the volunteer/admin moderation queue.
// Why: volunteers need pending and historical submissions before approving them.
// How: calls the role-protected `/reviews/queue` endpoint with pagination/filter.
export async function getReviewModerationQueue(
  signal: AbortSignal,
  options: {
    page?: number;
    limit?: number;
    status?: ReviewStatus | "all";
  } = {},
): Promise<PagedResult<ReviewModerationItem>> {
  const path = withQuery("/reviews/queue", {
    page: options.page ?? 1,
    limit: options.limit ?? 20,
    status:
      options.status && options.status !== "all" ? options.status : undefined,
  });
  const { data, meta } = await apiFetchPage<unknown>(path, { signal });
  return {
    items: mapList(data, toModerationReview),
    meta: toMeta(meta, Array.isArray(data) ? data.length : 0),
  };
}

// What: toggles one review like for the current user/guest visitor.
// Why: the heart control needs the fresh liked state and total count.
// How: posts the browser visitor id; backend prefers auth user id when signed in.
export async function toggleReviewLike(
  reviewId: string,
  visitorId: string,
): Promise<{ liked: boolean; likeCount: number }> {
  const data = await apiFetch<unknown>(
    `/reviews/${encodeURIComponent(reviewId)}/like`,
    { method: "POST", body: visitorId ? { visitorId } : {} },
  );
  const raw = asRecord(data);
  return {
    liked: raw.liked === true,
    likeCount: Math.max(0, Math.round(Number(raw.likeCount) || 0)),
  };
}

// What: permanently deletes a community review.
// Why: authors can remove their own review from public pages, while volunteers
// and admins delete any review from the moderation queue.
// How: sends DELETE to `/reviews/:id`; server enforces owner/staff permission.
export async function deleteCommunityReview(reviewId: string) {
  return apiFetch<unknown>(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
  });
}

// What: approves or rejects a community review from the moderation queue.
// Why: only moderation actions may publish a story to the public pages.
// How: patches the protected review status endpoint; errors bubble as ApiError.
export async function moderateCommunityReview(
  reviewId: string,
  status: "approved" | "rejected",
) {
  return apiFetch<unknown>(
    `/reviews/${encodeURIComponent(reviewId)}/status`,
    { method: "PATCH", body: { status } },
  );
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
