// Admin user-management row returned by the dashboard API.

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
  status: string;
};

import type { PersonalDetails } from "@/lib/types/user-profile";

// Read-only admin user detail (account + donor profile fields, never secrets).
export type AdminUserDetail = AdminUser & {
  image: string | null;
  phone: string | null;
  donorSearchConsent: boolean;
  personalDetails: PersonalDetails | null;
  createdAt: string | null;
  profileUpdatedAt: string | null;
};
