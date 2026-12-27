// Funding contribution gateways + contribution ledger row shape. SSLCommerz
// hosted checkout is active; Stripe is shown as coming soon until its backend
// integration is approved and implemented.

export type PaymentGateway = "SSLCommerz" | "Stripe";

export type ContributionRecord = {
  id: string;
  donorName: string;
  donorImage: string | null;
  amount: number;
  gateway: PaymentGateway;
  /** ISO timestamp from the backend verified ledger (formatted in Dhaka time). */
  date: string;
};
