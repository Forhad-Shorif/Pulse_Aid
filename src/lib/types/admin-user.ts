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
  isProtected: boolean;
};

// Read-only admin user detail (account + donor profile fields, never secrets
// or private personal details).
export type AdminUserDetail = AdminUser & {
  image: string | null;
  phone: string | null;
  donorSearchConsent: boolean;
  createdAt: string | null;
  profileUpdatedAt: string | null;
};
