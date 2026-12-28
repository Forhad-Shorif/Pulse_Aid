import type { PaymentGateway } from "@/lib/types/funding";

import { sslcommerzProvider } from "./sslcommerz";
import { stripeProvider } from "./stripe";
import type { FundingProviderDefinition } from "./types";

// Single registry for all funding gateways shown on the page, in display order.
export const FUNDING_PROVIDERS: readonly FundingProviderDefinition[] = [
  sslcommerzProvider,
  stripeProvider,
];

export const DEFAULT_FUNDING_GATEWAY: PaymentGateway = sslcommerzProvider.label;

export const FUNDING_GATEWAYS: readonly PaymentGateway[] = FUNDING_PROVIDERS.map(
  (provider) => provider.label,
);

// Resolves a display label such as "Stripe" to its provider definition/key.
export function getFundingProvider(
  label: PaymentGateway,
): FundingProviderDefinition {
  return (
    FUNDING_PROVIDERS.find((provider) => provider.label === label) ??
    sslcommerzProvider
  );
}

export type { FundingProviderDefinition };
