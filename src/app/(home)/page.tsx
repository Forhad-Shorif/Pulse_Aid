import type { Metadata } from "next";

import { CommunityReviews } from "@/components/Home-Page/CommunityReviews";
import { CompatibilityChecker } from "@/components/Home-Page/CompatibilityChecker";
import { ContactForm } from "@/components/Home-Page/ContactForm";
import { HeroBanner } from "@/components/Home-Page/Hero-Banner";
import { LiveAvailabilityCta } from "@/components/Home-Page/LiveAvailabilityCta";
import { QuickSearch } from "@/components/Home-Page/QuickSearch";
import { UrgentRequests } from "@/components/Home-Page/UrgentRequests";

export const metadata: Metadata = {
  title: "Donate Blood, Save a Life",
  description:
    "PulseAid connects voluntary blood donors with patients and hospitals across all 64 districts of Bangladesh.",
};

// Public home page composed from the latest Figma sections.
// Sections backed by backend data (urgent requests, live need pulse, approved
// reviews) render honest loading/empty/error states — no fabricated numbers.
export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <QuickSearch />
      <UrgentRequests />
      <LiveAvailabilityCta />
      <CompatibilityChecker />
      <CommunityReviews />
      <ContactForm />
    </>
  );
}
