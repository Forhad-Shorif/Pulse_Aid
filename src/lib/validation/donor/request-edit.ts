import { z } from "zod";

import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

// Today's calendar day in Dhaka as `YYYY-MM-DD` for past-date checks.
const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

// Validates the donor edit-request form before updating the request.
// Why: keeps editable field rules in one schema for the edit modal.
// How: trims the recipient name, checks the location pair and optional date.
export const donationRequestEditSchema = z
  .object({
    recipientName: z.string().trim().min(2, "Please enter the recipient name."),
    districtId: z.string(),
    upazilaId: z.string(),
    donationDate: z.string(),
    donationTime: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!isValidUpazilaForDistrict(data.districtId, data.upazilaId)) {
      ctx.addIssue({
        code: "custom",
        path: ["upazilaId"],
        message: "Please select a valid district and upazila.",
      });
      return;
    }
    if (data.donationDate && data.donationDate < todayInDhaka()) {
      ctx.addIssue({
        code: "custom",
        path: ["donationDate"],
        message: "Donation date cannot be in the past.",
      });
    }
  });

export type DonationRequestEditForm = z.input<
  typeof donationRequestEditSchema
>;
