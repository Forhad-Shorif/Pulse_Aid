import type { Metadata } from "next";
import { Suspense } from "react";

import { SearchDonorsView } from "@/components/Home-Page/SearchDonorsView";

export const metadata: Metadata = {
  title: "Search Donors",
  description:
    "Search verified blood donors by blood group, district, and upazila, or browse live donor availability posts across Bangladesh.",
};

// Suspense boundary is required because the client view reads URL query
// params (e.g. /search-donors?bloodGroup=O%2B&district=Dhaka from QuickSearch).
export default function SearchDonorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-surface-container" />
          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-surface-low" />
        </div>
      }
    >
      <SearchDonorsView />
    </Suspense>
  );
}
