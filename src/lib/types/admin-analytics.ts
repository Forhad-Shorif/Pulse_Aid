// Admin analytics uses the same aggregate contract as volunteer analytics.
export type AdminAnalytics = VolunteerAnalytics;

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
