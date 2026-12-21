import { z } from "zod";

// Validates the public community review form before submitting for moderation.
// Why: keeps text rules in one schema next to the review modal.
// How: trims reviewer details and requires a meaningful review message.
export const communityReviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  district: z.string().trim().min(2, "Please enter your district."),
  text: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your experience."),
});

export type CommunityReviewForm = z.input<typeof communityReviewSchema>;
