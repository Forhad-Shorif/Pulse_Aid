// Donor availability records returned by the dashboard and public APIs.

export type AvailabilityStatus = "active" | "paused";

// Full post shape for the signed-in owner's dashboard form and cards.
export type AvailabilityPost = {
  id: string;
  bloodGroup: string;
  availableTime: string;
  district: string;
  upazila: string;
  area: string;
  phone: string;
  email: string;
  note: string;
  status: AvailabilityStatus;
  consentToShowContact: boolean;
  createdAt: string;
  updatedAt: string;
};

// Public-safe projection: only active, consented posts from active donors.
export type PublicAvailabilityPost = {
  id: string;
  name: string;
  bloodGroup: string;
  availableTime: string;
  district: string;
  upazila: string;
  area: string;
  phone: string;
  email: string;
  note: string;
  status: AvailabilityStatus;
  createdAt: string;
  updatedAt: string;
};
