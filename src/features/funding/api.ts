import { apiFetch } from "@/lib/api/client";
import { API_BASE_URL } from "@/lib/api/config";

import type {
  FundingCheckoutInput,
  FundingCheckoutSession,
  FundingGatewayFilter,
  FundingRecord,
  PublicFundingRecord,
} from "./types";

// Shape returned by the backend after it uploads a guest funding photo.
type ImageUploadResponse = {
  success?: boolean;
  message?: string;
  data?: { url?: string };
  error?: { message?: string };
};

// Creates a hosted SSLCommerz or Stripe checkout session on the backend. The
// backend validates the amount, resolves signed-in profile data or guest
// fields, and stores a pending transaction; the browser never marks payment
// successful.
export function createFundingCheckout(input: FundingCheckoutInput) {
  return apiFetch<FundingCheckoutSession>("/payments/checkout", {
    method: "POST",
    body: {
      amount: input.amount,
      gateway: input.gateway,
      ...(input.guest ? { guest: input.guest } : {}),
    },
  });
}

// Loads verified public contributions, optionally filtered by gateway.
export function getRecentFundings(
  gateway: FundingGatewayFilter = "all",
  limit = 20,
) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (gateway === "SSLCommerz") params.set("gateway", "sslcommerz");
  if (gateway === "Stripe") params.set("gateway", "stripe");

  return apiFetch<PublicFundingRecord[]>(
    `/fundings/recent?${params.toString()}`,
  );
}

// Loads the signed-in donor's verified funding history.
export function getMyFundings() {
  return apiFetch<FundingRecord[]>("/fundings/my");
}

// Uploads an optional guest funding photo through our backend proxy (never
// direct to ImageBB) and returns the hosted URL to attach to checkout.
export async function uploadFundingImage(file: File): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/uploads/funding-image`, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
      credentials: "include",
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ImageUploadResponse | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error?.message ||
        payload?.message ||
        "Image upload failed. Please try again.",
    );
  }

  const url = payload.data?.url;
  if (!url) {
    throw new Error("The server did not return an image URL.");
  }

  return url;
}
