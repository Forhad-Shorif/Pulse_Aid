import type { FundingProviderDefinition } from "./types";

// SSLCommerz shows local wallets and cards on its hosted checkout page.
export const sslcommerzProvider: FundingProviderDefinition = {
  key: "sslcommerz",
  label: "SSLCommerz",
  description: "bKash, Nagad, cards & bank",
  redirectMessage: "Redirecting to SSLCommerz secure checkout...",
  methods: ["bKash", "Nagad", "Rocket", "Cards", "Bank"],
};
