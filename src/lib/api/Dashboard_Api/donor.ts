import { apiFetch, apiFetchPage } from "@/lib/api/client";
import type {
  AvailabilityPost,
  PublicAvailabilityPost,
} from "@/lib/types/availability";
import type { BloodRequest } from "@/lib/types/blood-request";
import type { DonationRecord } from "@/lib/types/donation";
import type { PagedResult } from "@/lib/types/api-response";
import type { RegisteredDonor } from "@/lib/types/public-directory";

import {
  asRecord,
  getId,
  normalizeStatus,
  pick,
  signalOption,
  toPagedResult,
  withQuery,
} from "./shared";

// Donor-owned profile data, requests, commitments and availability.
// Every function here uses donor-scoped backend endpoints from Docs/04.

type RawRecord = Record<string, unknown>;

export type RequestFilters = {
  status?: string;
  bloodGroup?: string;
  district?: string;
  search?: string;
  page?: number;
  limit?: number;
};

type PublicAvailabilityFilters = {
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  includeCompatible?: boolean;
  page?: number;
  limit?: number;
};

// ─── Blood requests + donations ────────────────────────────────────────────

export const toBloodRequest = (raw: RawRecord): BloodRequest => {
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

export const toDonation = (raw: RawRecord): DonationRecord => {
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

// Public/shared request directory used by donor pages and the shared request
// view; the backend applies role-aware visibility rules.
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

export async function deleteBloodRequest(requestId: string) {
  return apiFetch<unknown>(`/requests/${encodeURIComponent(requestId)}`, {
    method: "DELETE",
  });
}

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

// ─── Donor availability + public directory ─────────────────────────────────

export const toAvailabilityPost = (raw: RawRecord): AvailabilityPost => {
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

export const toPublicAvailabilityPost = (raw: RawRecord): PublicAvailabilityPost => ({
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

export const toRegisteredDonor = (raw: RawRecord): RegisteredDonor => ({
  id: getId(raw),
  name: pick(raw, "name"),
  bloodGroup: pick(raw, "bloodGroup", "group"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  image: pick(raw, "image") || null,
});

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

export async function createReport(body: {
  reportedPerson: string;
  issue: string;
  details: string;
}) {
  return apiFetch<unknown>("/reports", { method: "POST", body });
}
