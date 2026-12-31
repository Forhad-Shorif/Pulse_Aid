// Public community review role union + approved and moderation record shapes.

export type ReviewRole = "donor" | "recipient" | "volunteer" | "other";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type Review = {
  id: string;
  name: string;
  role: ReviewRole;
  district: string;
  bloodGroup: string;
  rating: number;
  text: string;
  likeCount: number;
  liked: boolean;
  canDelete: boolean;
  createdAt: string;
};

// Volunteer/admin moderation rows keep the review status plus update time.
export type ReviewModerationItem = Review & {
  status: ReviewStatus;
  updatedAt: string;
};
