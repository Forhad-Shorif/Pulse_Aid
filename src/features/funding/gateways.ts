import type { PaymentGateway } from "@/lib/types/funding";

// First-release payment gateway. SSLCommerz hosted checkout exposes all local
// options (bKash, Nagad, Rocket, cards, bank) so PulseAid needs one integration
// and donors pick their preferred method on the gateway page.
export const FUNDING_GATEWAY: PaymentGateway = "SSLCommerz";

// Methods SSLCommerz shows on its hosted checkout page — shown in the UI so
// donors know they can pay with whichever option they already use.
export const FUNDING_PAYMENT_METHODS = [
  "bKash",
  "Nagad",
  "Rocket",
  "Cards",
  "Bank",
] as const;
