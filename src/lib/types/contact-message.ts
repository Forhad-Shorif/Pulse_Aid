// Public home-page contact message shown in the volunteer review desk.

export type ContactMessageStatus = "new" | "reviewed";

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactMessageStatus;
  reviewedAt: string | null;
  createdAt: string;
};
