// Funding checkout + verified funding history contracts, scaffolded from
// Docs/07-OTHER-COLLECTIONS.md. Exact DTO fields lock together with the backend
// Zod schema when the payments/fundings module is implemented.

export type FundingCheckoutInput = {
  /** Contribution amount in whole BDT; the backend validates min/max policy. */
  amount: number;
};

export type FundingCheckoutSession = {
  transactionId: string;
  amount: number;
  currency: "BDT";
  gateway: "sslcommerz";
  /** Hosted SSLCommerz checkout page where the donor picks bKash/Nagad/Rocket/card. */
  checkoutUrl: string;
};

export type FundingRecord = {
  id: string;
  amount: number;
  currency: "BDT";
  status: "successful" | "refunded";
  createdAt: string;
};
