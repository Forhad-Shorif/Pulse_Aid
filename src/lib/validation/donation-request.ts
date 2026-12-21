import { z } from "zod";

import { isBloodGroup } from "@/lib/constants/blood";
import { isValidUpazilaForDistrict } from "@/lib/constants/upazilas";

// Today's calendar day in Dhaka as `YYYY-MM-DD` for past-date checks.
const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

// Validates the donor's blood request form before the API call.
// Why: keeps every field rule in one schema instead of scattered ifs.
// How: trims text, checks location pair + date, then maps issues per field.
export const donationRequestSchema = z
  .object({
    recipientName: z.string().trim().min(2, "Enter the recipient's full name."),
    bloodGroup: z.string().refine(isBloodGroup, "Select a blood group."),
    districtId: z.string().min(1, "Select a district."),
    upazilaId: z.string().min(1, "Select an upazila."),
    hospitalName: z
      .string()
      .trim()
      .min(2, "Enter the hospital or clinic name."),
    fullAddress: z.string().trim().min(6, "Enter the full hospital address."),
    donationDate: z.string().min(1, "Select the donation date."),
    donationTime: z.string().min(1, "Select the donation time."),
    requestMessage: z
      .string()
      .trim()
      .min(10, "Describe the request in at least 10 characters."),
  })
  .superRefine((data, ctx) => {
    if (
      data.districtId &&
      data.upazilaId &&
      !isValidUpazilaForDistrict(data.districtId, data.upazilaId)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["upazilaId"],
        message: "Select an upazila from the chosen district.",
      });
    }
    if (data.donationDate && data.donationDate < todayInDhaka()) {
      ctx.addIssue({
        code: "custom",
        path: ["donationDate"],
        message: "Donation date cannot be in the past.",
      });
    }
  });

export type DonationRequestForm = z.input<typeof donationRequestSchema>;
