import type { Metadata } from "next";

import { FundingView } from "@/components/Home-Page/FundingView";

export const metadata: Metadata = {
  title: "Support Funding",
  description:
    "Support PulseAid emergency blood logistics, cold-chain transport, screening kits, and voluntary blood donation camps across Bangladesh.",
};

export default function FundingPage() {
  return <FundingView />;
}
