import { z } from "zod";

// Validates the public contact form before posting to `/contact-messages`.
// Why: keeps field rules in one schema for the home-page contact section.
// How: trims text and checks name, email format and message length.
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  email: z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your message in at least 10 characters."),
});

export type ContactForm = z.input<typeof contactSchema>;
