// Funding contribution gateway + contribution ledger record shape. First
// release uses SSLCommerz only; its hosted checkout covers bKash, Nagad,
// Rocket, cards and bank before a verified ledger entry is written.

export type PaymentGateway = "SSLCommerz";

export type ContributionRecord = {
  id: string;
  donorName: string;
  amount: number;
  gateway: PaymentGateway;
  /** ISO date string (YYYY-MM-DD) formatted in Asia/Dhaka at render time. */
  date: string;
};
