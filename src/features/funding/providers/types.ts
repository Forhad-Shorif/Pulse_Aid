import type { FundingGatewayKey } from "@/features/funding/types";
import type { PaymentGateway } from "@/lib/types/funding";

// Display metadata for one payment gateway; each provider lives in its own
// file so UI labels, redirect copy and methods stay easy to maintain.
export type FundingProviderDefinition = {
  key: FundingGatewayKey;
  label: PaymentGateway;
  description: string;
  redirectMessage: string;
  methods: readonly string[];
};
