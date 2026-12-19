import type { Metadata } from "next";

import { RequestDetailView } from "@/components/Home-Page/RequestDetailView";

export const metadata: Metadata = {
  title: "Blood Request Details",
  description:
    "View verified hospital and schedule details for a pending PulseAid blood donation request.",
};

// Next.js 16 passes route params as a promise; await before handing the id
// to the client detail view so deep links resolve on first render.
export default async function DonationRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetailView requestId={id} />;
}
