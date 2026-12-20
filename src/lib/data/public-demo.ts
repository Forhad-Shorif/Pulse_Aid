import type { ContributionRecord } from "@/lib/types/funding";

// Temporary local dataset for the funding page until the payment/funding
// backend contract is wired. Donor search and live availability now read the
// real API instead.

export const INITIAL_CONTRIBUTIONS: ContributionRecord[] = [
  {
    id: "fd-1",
    donorName: "Tariqul Islam",
    amount: 5000,
    gateway: "SSLCommerz",
    date: "2026-12-16",
  },
  {
    id: "fd-2",
    donorName: "Samira Chowdhury",
    amount: 2500,
    gateway: "Stripe",
    date: "2026-12-14",
  },
  {
    id: "fd-3",
    donorName: "Kamrul Hasan",
    amount: 1000,
    gateway: "SSLCommerz",
    date: "2026-12-11",
  },
];
