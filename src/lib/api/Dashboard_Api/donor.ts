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
  signalOption,
  toAvailabilityPost,
  toBloodRequest,
  toDonation,
  toPagedResult,
  toPublicAvailabilityPost,
  toRegisteredDonor,
  withQuery,
  type RequestFilters,
} from "./shared";

// Donor-owned profile data, requests, commitments and availability.
// Every function here uses donor-scoped backend endpoints from Docs/04.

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

export async function createReport(body: {
  reportedPerson: string;
  issue: string;
  details: string;
}) {
  return apiFetch<unknown>("/reports", { method: "POST", body });
}
