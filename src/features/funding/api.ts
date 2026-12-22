import { apiFetch } from "@/lib/api/client";

import type {
  FundingCheckoutInput,
  FundingCheckoutSession,
  FundingRecord,
} from "./types";

// Creates a hosted SSLCommerz checkout session on the backend. The backend
// validates the amount and stores a pending transaction; the browser never
// marks a payment successful on its own.
export function createFundingCheckout(input: FundingCheckoutInput) {
  return apiFetch<FundingCheckoutSession>("/payments/checkout", {
    method: "POST",
    body: { amount: input.amount },
  });
}

// Loads the signed-in donor's verified funding history (successful/refunded
// entries only, written by the backend after gateway verification).
export function getMyFundings() {
  return apiFetch<FundingRecord[]>("/fundings/my");
}
