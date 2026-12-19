// Admin dashboard analytics totals and pending-by-group breakdown.

export type AdminAnalytics = {
  totalDonors: number | null;
  totalFunding: number | null;
  totalRequests: number | null;
  pendingByGroup: { bloodGroup: string; count: number }[];
};
