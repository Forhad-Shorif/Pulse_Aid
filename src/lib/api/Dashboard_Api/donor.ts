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
  mapList,
  normalizeStatus,
  pick,
  toPagedResult,
  withQuery,
} from "./shared";

// Donor-owned profile data, requests, commitments and availability.
// Endpoints and response shapes follow the backend Docs/04 contract.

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

export const toBloodRequest = (raw: RawRecord): BloodRequest => ({
  id: getId(raw),
  recipientName: pick(raw, "recipientName"),
  requesterName: pick(raw, "requesterName"),
  requesterEmail: pick(raw, "requesterEmail"),
  requesterPhone: pick(raw, "requesterPhone"),
  bloodGroup: pick(raw, "bloodGroup"),
  district: pick(raw, "recipientDistrict"),
  upazila: pick(raw, "recipientUpazila"),
  hospitalName: pick(raw, "hospitalName"),
  fullAddress: pick(raw, "fullAddress"),
  donationDate: pick(raw, "donationDate"),
  donationTime: pick(raw, "donationTime"),
  requestMessage: pick(raw, "requestMessage"),
  status: normalizeStatus(pick(raw, "status")) || "pending",
  donorName: pick(raw, "donorName"),
  donorEmail: pick(raw, "donorEmail"),
  donorPhone: pick(raw, "donorPhone"),
  createdAt: pick(raw, "createdAt"),
});

export const toDonation = (raw: RawRecord): DonationRecord => ({
  id: getId(raw),
  requestId: pick(raw, "requestId"),
  recipientName: pick(raw, "recipientName"),
  hospitalName: pick(raw, "hospitalName"),
  address: pick(raw, "address"),
  requesterName: pick(raw, "requesterName"),
  donationDate: pick(raw, "donationDate"),
  donationTime: pick(raw, "donationTime"),
  bloodGroup: pick(raw, "bloodGroup"),
  status: normalizeStatus(pick(raw, "status")) || "in_progress",
});

// Public/shared request directory; the backend applies role-aware visibility.
export async function getAllRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<PagedResult<BloodRequest>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests", { ...filters, limit: filters.limit ?? 8 }),
    { signal },
  );
  return toPagedResult(data, meta, toBloodRequest);
}

export async function getRequestById(
  requestId: string,
  signal: AbortSignal,
): Promise<BloodRequest> {
  const data = await apiFetch<unknown>(
    `/requests/${encodeURIComponent(requestId)}`,
    { signal },
  );
  return toBloodRequest(asRecord(data));
}

export async function getMyRequests(
  filters: RequestFilters,
  signal: AbortSignal,
): Promise<PagedResult<BloodRequest>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/requests/mine", { ...filters, limit: filters.limit ?? 8 }),
    { signal },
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
    { signal },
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

const availabilityStatus = (raw: RawRecord): "active" | "paused" =>
  normalizeStatus(pick(raw, "status")) === "paused" ? "paused" : "active";

export const toAvailabilityPost = (raw: RawRecord): AvailabilityPost => ({
  id: getId(raw),
  bloodGroup: pick(raw, "bloodGroup"),
  availableTime: pick(raw, "availableTime"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  area: pick(raw, "area"),
  phone: pick(raw, "phone"),
  email: pick(raw, "email"),
  note: pick(raw, "note"),
  status: availabilityStatus(raw),
  consentToShowContact: raw.consentToShowContact === true,
  createdAt: pick(raw, "createdAt"),
  updatedAt: pick(raw, "updatedAt"),
});

export const toPublicAvailabilityPost = (
  raw: RawRecord,
): PublicAvailabilityPost => ({
  id: getId(raw),
  name: pick(raw, "name"),
  bloodGroup: pick(raw, "bloodGroup"),
  availableTime: pick(raw, "availableTime"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  area: pick(raw, "area"),
  phone: pick(raw, "phone"),
  email: pick(raw, "email"),
  note: pick(raw, "note"),
  status: availabilityStatus(raw),
  createdAt: pick(raw, "createdAt"),
  updatedAt: pick(raw, "updatedAt"),
});

export const toRegisteredDonor = (raw: RawRecord): RegisteredDonor => ({
  id: getId(raw),
  name: pick(raw, "name"),
  bloodGroup: pick(raw, "bloodGroup"),
  district: pick(raw, "district"),
  upazila: pick(raw, "upazila"),
  image: pick(raw, "image") || null,
});

export async function getMyAvailability(
  signal: AbortSignal,
): Promise<AvailabilityPost[]> {
  const data = await apiFetch<unknown>("/availability/my", { signal });
  return mapList(data, toAvailabilityPost);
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

// Public registered donor search; only consented active donors are returned.
export async function getRegisteredDonors(
  filters: PublicAvailabilityFilters,
  signal: AbortSignal,
): Promise<PagedResult<RegisteredDonor>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/donors/search", { ...filters, limit: filters.limit ?? 50 }),
    { signal },
  );
  return toPagedResult(data, meta, toRegisteredDonor);
}

// Public live availability directory; only active, consent-shared posts return.
export async function getPublicAvailability(
  filters: PublicAvailabilityFilters,
  signal: AbortSignal,
): Promise<PagedResult<PublicAvailabilityPost>> {
  const { data, meta } = await apiFetchPage<unknown>(
    withQuery("/availability", { ...filters, limit: filters.limit ?? 50 }),
    { signal },
  );
  return toPagedResult(data, meta, toPublicAvailabilityPost);
}

export async function getPublicAvailabilityById(
  availabilityId: string,
  signal: AbortSignal,
): Promise<PublicAvailabilityPost> {
  const data = await apiFetch<unknown>(
    `/availability/${encodeURIComponent(availabilityId)}`,
    { signal },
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
