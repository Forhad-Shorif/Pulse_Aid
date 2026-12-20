// Moderation report record returned by the dashboard API.

export type ReportRecord = {
  id: string;
  reportedPerson: string;
  issue: string;
  details: string;
  reporterName: string;
  status: string;
  createdAt: string;
};
