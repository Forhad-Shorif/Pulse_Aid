// Funding contribution gateway union + preview ledger record shape.

export type PaymentGateway = "SSLCommerz" | "Stripe";

export type ContributionRecord = {
  id: string;
  donorName: string;
  amount: number;
  gateway: PaymentGateway;
  /** ISO date string (YYYY-MM-DD) formatted in Asia/Dhaka at render time. */
  date: string;
};
