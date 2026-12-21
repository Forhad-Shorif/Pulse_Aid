import { z } from "zod";

// What: validation schema for the login form.
// Why: keeps email/password rules in one place before Better Auth is called.
// How: trims email and checks the existing messages in field order.
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

export type LoginForm = z.input<typeof loginSchema>;
