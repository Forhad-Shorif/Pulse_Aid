// Funding contribution gateways + contribution ledger row shape. Both
// SSLCommerz and Stripe use hosted checkout pages via the backend.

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
