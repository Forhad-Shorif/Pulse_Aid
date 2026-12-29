import type { Metadata } from "next";

import { ReviewsPage } from "@/components/Home-Page/ReviewsPage";

export const metadata: Metadata = {
  title: "Community Reviews",
  description:
    "Read approved stories from PulseAid donors, recipients, and volunteers across Bangladesh.",
};

// Public community reviews route: shows latest 20 approved reviews per page.
export default function ReviewsRoute() {
  return <ReviewsPage />;
}
