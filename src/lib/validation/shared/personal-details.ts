import { z } from "zod";

const trimmed = z.string().trim();

// Validates the optional personal-details dialog before it is saved.
// Why: keeps required/optional profile detail rules in one schema.
// How: requires the four mandatory fields and trims optional text fields.
export const personalDetailsSchema = z.object({
  profession: trimmed.min(1, "Please enter your profession or occupation."),
  organization: trimmed,
  dateOfBirth: z.string().min(1, "Please enter your date of birth."),
  gender: z.string(),
  emergencyContact: trimmed.min(
    1,
    "Please enter an emergency contact number.",
  ),
  nationalId: trimmed,
  presentAddress: trimmed.min(1, "Please enter your present address."),
  permanentAddress: trimmed,
  bio: trimmed,
});

export type PersonalDetailsForm = z.input<typeof personalDetailsSchema>;
