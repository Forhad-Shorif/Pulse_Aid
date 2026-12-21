import { z } from "zod";

// Validates the compose-message form for donor/volunteer threads.
// Why: keeps the message length rule in one schema next to the modal.
// How: trims the message and requires at least 5 characters.
export const newThreadSchema = z.object({
  topic: z.string(),
  message: z
    .string()
    .trim()
    .min(5, "Please write your message (at least 5 characters)."),
});

// Validates a non-empty reply before posting it to the active thread.
export const replySchema = z.object({
  replyText: z.string().trim().min(1, "Please write a reply first."),
});
