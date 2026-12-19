import type { Metadata } from "next";

import { LiveAvailabilityView } from "@/components/Home-Page/LiveAvailabilityView";

export const metadata: Metadata = {
  title: "Live Donor Availability",
  description:
    "Browse verified donors who are ready to donate right now across Bangladesh, with direct location and contact details.",
};

export default function LiveAvailabilityPage() {
  return <LiveAvailabilityView />;
}
