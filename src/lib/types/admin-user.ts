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
