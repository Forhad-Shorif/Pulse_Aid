import { z } from "zod";

import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

const trimmed = z.string().trim();

// What: validation schema for the donor registration form.
// Why: keeps field rules and messages in one place before sign-up runs.
// How: checks fields in form order and reports the first failing rule.
export const registerSchema = z
  .object({
    fullName: trimmed,
    email: trimmed,
    password: z.string(),
    confirmPassword: z.string(),
    bloodGroup: z.string(),
    districtId: z.string(),
    upazilaId: z.string(),
  })
  .superRefine((data, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (data.fullName.length < 3) {
      return fail("fullName", "Please enter your full name.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return fail("email", "Please enter a valid email address.");
    }
    if (data.password.length < 8) {
      return fail("password", "Password must be at least 8 characters long.");
    }
    if (data.password !== data.confirmPassword) {
      return fail("confirmPassword", "Passwords do not match.");
    }
    if (!isValidUpazilaForDistrict(data.districtId, data.upazilaId)) {
      return fail("upazilaId", "Please select your district and upazila.");
    }
  });

export type RegisterForm = z.input<typeof registerSchema>;
