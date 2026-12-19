// Published announcement record returned by the dashboard API.

export type Announcement = {
  id: string;
  title: string;
  category: string;
  priority: string;
  details: string;
  publishedAt: string;
  authorName: string;
  status: string;
};
