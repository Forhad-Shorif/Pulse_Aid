import type { Metadata } from "next";

import { LiveAvailabilityDetailView } from "@/components/Home-Page/LiveAvailabilityDetailView";

export const metadata: Metadata = {
  title: "Live Availability Details",
  description:
    "View verified donor availability window, coverage area, compatible recipient blood groups, and direct contact details.",
};

// Next.js 16 route params are async; resolve the id before rendering the view.
export default async function LiveAvailabilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveAvailabilityDetailView postId={id} />;
}
