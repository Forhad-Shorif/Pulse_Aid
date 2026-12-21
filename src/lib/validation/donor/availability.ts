import { z } from "zod";

import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

const trimmed = z.string().trim();

// Validates the donor availability post form before saving.
// Why: keeps availability rules in one schema next to its form.
// How: checks fields in display order and reports the first error message.
export const availabilitySchema = z
  .object({
    bloodGroup: z.string(),
    availableTime: trimmed,
    districtId: z.string(),
    upazilaId: z.string(),
    area: trimmed,
    phone: trimmed,
    email: trimmed,
    note: trimmed,
    consentToShowContact: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (!data.availableTime) {
      return fail("availableTime", "Please enter when you are available.");
    }
    if (!isValidUpazilaForDistrict(data.districtId, data.upazilaId)) {
      return fail("upazilaId", "Please select a valid district and upazila.");
    }
    if (!data.area) {
      return fail("area", "Please enter a nearby area or landmark.");
    }
    if (!data.phone) {
      return fail("phone", "Please enter a phone or WhatsApp number.");
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      return fail("email", "Please enter a valid email address.");
    }
  });

export type AvailabilityForm = z.input<typeof availabilitySchema>;
