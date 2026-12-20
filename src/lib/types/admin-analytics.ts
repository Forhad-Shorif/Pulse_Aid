// Admin dashboard analytics totals and pending-by-group breakdown.

export type AdminAnalytics = {
  totalDonors: number | null;
  totalFunding: number | null;
  totalRequests: number | null;
  pendingByGroup: { bloodGroup: string; count: number }[];
};

// Volunteer dashboard aggregate returned by `GET /analytics/volunteer`.
export type VolunteerAnalytics = {
  range: "day" | "week" | "month";
  totals: {
    totalDonors: number;
    totalFunding: number;
    totalRequests: number;
  };
  statusCounts: {
    pending: number;
    inprogress: number;
    done: number;
    canceled: number;
  };
  pendingByGroup: { bloodGroup: string; count: number }[];
  trend: { label: string; count: number }[];
};
