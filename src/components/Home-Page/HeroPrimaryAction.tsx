"use client";

import Link from "next/link";
import { Droplet, HeartHandshake } from "lucide-react";

import { authClient } from "@/lib/auth/client";

// What: session-aware primary CTA for the home hero.
// Why: signed-in users should jump straight to the donation requests page,
// while guests still need to register as donors first.
// How: watches the Better Auth session client-side and swaps the link; while
// the session loads it shows a same-size placeholder to avoid a wrong flash.
export function HeroPrimaryAction() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-[46px] w-40 animate-pulse rounded-xl bg-surface-container"
      />
    );
  }

  if (session?.user) {
    return (
      <Link
        href="/donation-requests"
        className="pulse-btn inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
      >
        <Droplet className="size-4" fill="currentColor" aria-hidden="true" />
        Donate Blood
      </Link>
    );
  }

  return (
    <Link
      href="/register"
      className="pulse-btn inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
    >
      <HeartHandshake className="size-4" aria-hidden="true" />
      Join as a Donor
    </Link>
  );
}
