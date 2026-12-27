import type { PaymentGateway } from "@/lib/types/funding";

// Default gateway used when the modal opens; Stripe stays visible but shows a
// coming-soon toast until its backend integration is built.
export const DEFAULT_FUNDING_GATEWAY: PaymentGateway = "SSLCommerz";

// All gateway options shown on the funding page, in display order.
export const FUNDING_GATEWAYS: readonly PaymentGateway[] = [
  "SSLCommerz",
  "Stripe",
];

// Methods SSLCommerz shows on its hosted checkout page — shown in the UI so
// donors know they can pay with whichever option they already use.
export const FUNDING_PAYMENT_METHODS = [
  "bKash",
  "Nagad",
  "Rocket",
  "Cards",
  "Bank",
] as const;
