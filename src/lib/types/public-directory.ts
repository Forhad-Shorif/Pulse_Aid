// Preview dataset record shapes for public donor search + availability pages.

import type { BloodGroup } from "@/lib/types/blood-group";

export type RegisteredDonor = {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  status: "Eligible Now" | "Eligible in 14d";
  donations: number;
  responseMinutes: number;
};

export type PublicAvailabilityPost = {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  area: string;
  hospitals: string;
  window: string;
  postedAt: string;
  lastDonated: string;
  donations: number;
  responseMinutes: number;
  note: string;
  phone: string;
  email: string;
};
