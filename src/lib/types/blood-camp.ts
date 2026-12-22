// Blood donation camp record returned by the dashboard API.

export type BloodCamp = {
  id: string;
  title: string;
  district: string;
  upazila: string;
  venue: string;
  date: string;
  startTime: string;
  endTime: string;
  priorityGroups: string[] | "all";
  targetGroups: string;
  instructions: string;
  status: string;
  interestedCount: number;
  interested: boolean;
};
