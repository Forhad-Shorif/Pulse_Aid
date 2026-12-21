import { z } from "zod";

// Validates the shared report submission form for every dashboard role.
// Why: keeps report rules in one schema for donor/volunteer/admin routes.
// How: trims text and enforces minimum lengths before the API call.
export const reportSchema = z.object({
  reportedPerson: z
    .string()
    .trim()
    .min(2, "Please enter the reported person or account."),
  issue: z.string().trim().min(3, "Please enter a short issue summary."),
  details: z
    .string()
    .trim()
    .min(10, "Please describe the issue in at least 10 characters."),
});
