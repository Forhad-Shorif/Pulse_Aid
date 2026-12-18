import {
  apiFetch,
  apiFetchPage,
  type ApiMeta,
} from "@/lib/api/client";

// Shared dashboard DTOs and thin request functions.
// Endpoint families come from Docs/06; exact query/body fields stay mirrored
// here so backend contract changes only touch this file. Every page reads the
// normalized shapes below instead of raw backend records.

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const BD_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj",
  "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore",
  "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali",
  "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira",
  "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
] as const;

export type RequestStatus = "pending" | "in_progress" | "done" | "canceled";

export type ListMeta = { page: number; limit: number; total: number };
export type Paged<T> = { items: T[]; meta: ListMeta };

export type ProfileDTO = {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  lastDonationDate: string;
  phone: string;
  donorAvailability: string;
  district: string;
  upazila: string;
  avatarUrl: string;
  role: string;
  isBlocked: boolean;
};

export type BloodRequestDTO = {
  id: string;
  recipientName: string;
  requesterName: string;
  requesterEmail: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  createdAt: string;
};

export type DonationDTO = {
  id: string;
  requestId: string;
  recipientName: string;
  hospitalName: string;
  address: string;
  requesterName: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  status: string;
};

export type BloodCampDTO = {
  id: string;
  title: string;
  district: string;
  upazila: string;
  venue: string;
  date: string;
  startTime: string;
  endTime: string;
  targetGroups: string;
  instructions: string;
  status: string;
};

export type AnnouncementDTO = {
  id: string;
  title: string;
  category: string;
  priority: string;
  details: string;
  publishedAt: string;
  authorName: string;
  status: string;
};

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
  status: string;
};

export type MessageThreadDTO = {
  id: string;
  subject: string;
  updatedAt: string;
  status: string;
  messages: {
    id: string;
    senderName: string;
    senderRole: string;
    body: string;
    createdAt: string;
  }[];
};

export type ReportDTO = {
  id: string;
  reportedPerson: string;
  issue: string;
  reporterName: string;
  status: string;
  createdAt: string;
};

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

const toMeta = (meta: ApiMeta | undefined, count: number): ListMeta => {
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
function toPaged<T>(
  payload: unknown,
  meta: ApiMeta | undefined,
  mapItem: (record: RawRecord) => T,
): Paged<T> {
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

const toBloodRequest = (raw: RawRecord): BloodRequestDTO => {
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

const toDonation = (raw: RawRecord): DonationDTO => {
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

const toCamp = (raw: RawRecord): BloodCampDTO => {
  const groups = raw.targetGroups ?? raw.priorityGroups ?? raw.bloodGroups;
  const targetGroups = Array.isArray(groups)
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
    targetGroups,
    instructions: pick(raw, "instructions", "details"),
    status: normalizeStatus(pick(raw, "status")) || "upcoming",
  };
};

const toAnnouncement = (raw: RawRecord): AnnouncementDTO => {
  const author = asRecord(raw.author ?? raw.createdBy);

  return {
    id: getId(raw),
    title: pick(raw, "title"),
    category: pick(raw, "category") || "general_update",
    priority: (pick(raw, "priority") || "normal").toLowerCase(),
    details: pick(raw, "details", "description", "message"),
    publishedAt: pick(raw, "publishedAt", "createdAt", "date"),
    authorName: pick(raw, "authorName") || pick(author, "name"),
    status: normalizeStatus(pick(raw, "status")) || "published",
  };
};

const toAdminUser = (raw: RawRecord): AdminUserDTO => ({
  id: getId(raw),
  name: pick(raw, "name", "fullName"),
  email: pick(raw, "email"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  role: (pick(raw, "role") || "donor").toLowerCase(),
  status: (pick(raw, "status", "accountStatus") || "active").toLowerCase(),
});

const toThread = (raw: RawRecord): MessageThreadDTO => {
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

const toReport = (raw: RawRecord): ReportDTO => {
  const reported = asRecord(raw.reportedPerson ?? raw.reportedUser);
  return {
    id: getId(raw),
    reportedPerson:
      pick(raw, "reportedPersonName", "reportedPerson") ||
      pick(reported, "name", "email") ||
      "Unknown account",
    issue: pick(raw, "issue", "details", "description"),
    reporterName: pick(raw, "reporterName", "submittedBy"),
    status: normalizeStatus(pick(raw, "status")) || "submitted",
    createdAt: pick(raw, "createdAt"),
  };
};

const toProfile = (raw: RawRecord): ProfileDTO => ({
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

export async function getProfile(signal: AbortSignal): Promise<ProfileDTO> {
  const data = await apiFetch<unknown>("/users/me/profile", signalOption(signal));
  return toProfile(asRecord(data));
}

export async function updateProfile(
  body: Record<string, string>,
): Promise<ProfileDTO> {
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
  search?: string;
  page?: number;
  limit?: number;
};

export async function getMyRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<Paged<BloodRequestDTO>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests/mine", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPaged(data, meta, toBloodRequest);
}

export async function getAllRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<Paged<BloodRequestDTO>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPaged(data, meta, toBloodRequest);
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
): Promise<Paged<DonationDTO>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/donations/mine", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPaged(data, meta, toDonation);
}

export async function cancelDonationCommitment(donationId: string) {
  return apiFetch<unknown>(
    `/donations/${encodeURIComponent(donationId)}/status`,
    { method: "PATCH", body: { status: "canceled" } },
  );
}

// ─── Blood camps ────────────────────────────────────────────────────────────

export async function getPublishedCamps(
  signal: AbortSignal,
): Promise<BloodCampDTO[]> {
  const { data } = await apiFetchPage<unknown>(
    "/blood-camps",
    signalOption(signal),
  );
  return toPaged(data, undefined, toCamp).items;
}

export async function getMyCamps(
  status: string | undefined,
  signal: AbortSignal,
): Promise<BloodCampDTO[]> {
  const { data } = await apiFetchPage<unknown>(
    withQuery("/blood-camps/mine", { status }),
    signalOption(signal),
  );
  return toPaged(data, undefined, toCamp).items;
}

export async function createBloodCamp(body: Record<string, string>) {
  return apiFetch<unknown>("/blood-camps", { method: "POST", body });
}

export async function updateBloodCamp(
  campId: string,
  body: Record<string, string>,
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
): Promise<AnnouncementDTO[]> {
  const { data } = await apiFetchPage<unknown>(
    "/announcements",
    signalOption(signal),
  );
  return toPaged(data, undefined, toAnnouncement).items;
}

export async function getMyAnnouncements(
  signal: AbortSignal,
): Promise<AnnouncementDTO[]> {
  const { data } = await apiFetchPage<unknown>(
    "/announcements/mine",
    signalOption(signal),
  );
  return toPaged(data, undefined, toAnnouncement).items;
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
): Promise<Paged<AdminUserDTO>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/admin/users", { ...filters, limit: filters.limit ?? 8 }),
    signalOption(signal),
  );
  return toPaged(data, meta, toAdminUser);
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

export type AdminAnalyticsDTO = {
  totalDonors: number | null;
  totalFunding: number | null;
  totalRequests: number | null;
  pendingByGroup: { bloodGroup: string; count: number }[];
};

export async function getAdminAnalytics(
  range: "day" | "week" | "month",
  signal: AbortSignal,
): Promise<AdminAnalyticsDTO> {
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
): Promise<MessageThreadDTO[]> {
  const { data } = await apiFetchPage<unknown>(
    "/messages/threads",
    signalOption(signal),
  );
  return toPaged(data, undefined, toThread).items;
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
    `/messages/threads/${encodeURIComponent(threadId)}/replies`,
    { method: "POST", body: { message } },
  );
}

export async function markThreadReviewed(threadId: string) {
  return apiFetch<unknown>(
    `/messages/threads/${encodeURIComponent(threadId)}/reviewed`,
    { method: "PATCH" },
  );
}

// ─── Reports ────────────────────────────────────────────────────────────────

export async function getReports(signal: AbortSignal): Promise<ReportDTO[]> {
  const { data } = await apiFetchPage<unknown>("/reports", signalOption(signal));
  return toPaged(data, undefined, toReport).items;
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
  return apiFetch<unknown>(`/reports/${encodeURIComponent(reportId)}`, {
    method: "PATCH",
    body: { action },
  });
}

// ─── Public Home Reviews ────────────────────────────────────────────────────

export type ReviewRole = "donor" | "recipient" | "volunteer" | "other";

export type ReviewDTO = {
  id: string;
  name: string;
  role: ReviewRole;
  district: string;
  bloodGroup: string;
  rating: number;
  text: string;
  createdAt: string;
};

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
const toReview = (raw: RawRecord, index: number): ReviewDTO | null => {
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
): Promise<ReviewDTO[]> {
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
    .filter((entry): entry is ReviewDTO => entry !== null);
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
