// Public community review role union + approved review record shape.

export type ReviewRole = "donor" | "recipient" | "volunteer" | "other";

export type Review = {
  id: string;
  name: string;
  role: ReviewRole;
  district: string;
  bloodGroup: string;
  rating: number;
  text: string;
  createdAt: string;
};
