import { z } from "zod";

// Validates the volunteer important-announcement form before saving.
// Why: keeps title/body rules in one schema instead of inline checks.
// How: trims text, enforces minimum lengths, and types the form state.
export const announcementSchema = z.object({
  title: z.string().trim().min(3, "Please enter an announcement title."),
  category: z.string(),
  priority: z.string(),
  details: z
    .string()
    .trim()
    .min(10, "Please write announcement details (at least 10 characters)."),
});

export type AnnouncementForm = z.input<typeof announcementSchema>;
