// Authenticated donor/volunteer/admin profile + personal details shapes.

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  lastDonationDate: string;
  phone: string;
  donorAvailability: string;
  district: string;
  upazila: string;
  avatarUrl: string;
  role: string;
  isBlocked: boolean;
  donorSearchConsent: boolean;
  personalDetails: PersonalDetails | null;
};

export type PersonalDetails = {
  profession: string;
  organization: string;
  dateOfBirth: string;
  gender: string;
  emergencyContact: string;
  nationalId: string;
  presentAddress: string;
  permanentAddress: string;
  bio: string;
};
