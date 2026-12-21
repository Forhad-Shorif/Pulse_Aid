import { z } from "zod";

import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

const trimmed = z.string().trim();

// Validates the donor profile form before uploading/saving changes.
// Why: keeps profile rules in one schema shared by every dashboard role.
// How: trims text fields and checks phone, location pair and last date.
export const profileSchema = z
  .object({
    name: trimmed,
    bloodGroup: z.string(),
    lastDonationDate: z.string(),
    phone: trimmed,
    donorAvailability: trimmed,
    districtId: z.string(),
    upazilaId: z.string(),
    avatarUrl: z.string(),
    donorSearchConsent: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (data.name.length < 2) {
      return fail("name", "Please enter your full name.");
    }
    if (!data.bloodGroup) {
      return fail("bloodGroup", "Please select your blood group.");
    }
    if (data.phone && !/^[0-9+\-\s]{7,20}$/.test(data.phone)) {
      return fail("phone", "Please enter a valid phone number.");
    }
    if (!data.districtId) {
      return fail("districtId", "Please select your district.");
    }
    if (!isValidUpazilaForDistrict(data.districtId, data.upazilaId)) {
      return fail("upazilaId", "Please select a valid upazila for your district.");
    }
    if (
      data.lastDonationDate &&
      new Date(data.lastDonationDate).getTime() > Date.now()
    ) {
      return fail("lastDonationDate", "Last donation date cannot be in the future.");
    }
  });

export type ProfileForm = z.input<typeof profileSchema>;
