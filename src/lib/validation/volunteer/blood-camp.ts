import { z } from "zod";

import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

const trimmed = z.string().trim();

// Validates the volunteer blood camp form before creating or updating.
// Why: keeps camp field rules in one schema shared by the modal.
// How: checks fields in display order and reports the first error message.
export const bloodCampSchema = z
  .object({
    title: trimmed,
    districtId: z.string(),
    priorityGroup: z.string(),
    venue: trimmed,
    upazilaId: z.string(),
    date: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    instructions: trimmed,
  })
  .superRefine((data, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (data.title.length < 3) {
      return fail("title", "Please enter a camp title.");
    }
    if (data.venue.length < 2) {
      return fail("venue", "Please enter the hospital or venue.");
    }
    if (!isValidUpazilaForDistrict(data.districtId, data.upazilaId)) {
      return fail("upazilaId", "Please select a valid district and upazila.");
    }
    if (!data.date) {
      return fail("date", "Please select the camp date.");
    }
    if (!data.startTime || !data.endTime) {
      return fail("startTime", "Please set the start and end time.");
    }
    if (data.endTime <= data.startTime) {
      return fail("endTime", "End time must be later than start time.");
    }
    if (data.instructions.length < 10) {
      return fail(
        "instructions",
        "Please add instructions for donors (at least 10 characters).",
      );
    }
  });

export type BloodCampForm = z.input<typeof bloodCampSchema>;
