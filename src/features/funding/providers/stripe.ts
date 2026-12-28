import type { FundingProviderDefinition } from "./types";

// Stripe hosted Checkout collects card details on Stripe's own page.
export const stripeProvider: FundingProviderDefinition = {
  key: "stripe",
  label: "Stripe",
  description: "Visa, Mastercard & Amex cards",
  redirectMessage: "Redirecting to Stripe secure checkout...",
  methods: ["Visa", "Mastercard", "Amex"],
};
