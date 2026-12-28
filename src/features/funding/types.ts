// Funding checkout, public ledger and own-history DTOs matching the backend
// payments/fundings modules.

export type FundingGatewayKey = "sslcommerz" | "stripe";

export type FundingGuestDetails = {
  name: string;
  email: string;
  phone?: string;
  image?: string;
};

export type FundingCheckoutInput = {
  /** Contribution amount in whole BDT; the backend validates min/max policy. */
  amount: number;
  /** Provider selected in the Give Fund dialog. */
  gateway: FundingGatewayKey;
  /** Required only for guests; signed-in users are resolved from the session. */
  guest?: FundingGuestDetails;
};

export type FundingCheckoutSession = {
  transactionId: string;
  amount: number;
  currency: "BDT";
  gateway: FundingGatewayKey;
  /** Hosted SSLCommerz or Stripe checkout page where the donor pays. */
  checkoutUrl: string;
};

// Raw public ledger row from GET /fundings/recent (safe display fields only).
export type PublicFundingRecord = {
  id: string;
  donorName: string;
  donorImage: string | null;
  amount: number;
  currency: "BDT";
  gateway: FundingGatewayKey;
  createdAt: string;
};

export type FundingRecord = {
  id: string;
  amount: number;
  currency: "BDT";
  status: "successful" | "refunded";
  gateway: FundingGatewayKey;
  createdAt: string;
};

export type FundingGatewayFilter = "all" | "SSLCommerz" | "Stripe";
