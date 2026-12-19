import type { Metadata } from "next";

import { DonationRequestsDirectory } from "@/components/Home-Page/DonationRequestsDirectory";

export const metadata: Metadata = {
  title: "Donation Requests",
  description:
    "Browse verified pending blood donation requests across all 64 districts of Bangladesh and connect directly with patients in need.",
};

export default function DonationRequestsPage() {
  return <DonationRequestsDirectory />;
}
