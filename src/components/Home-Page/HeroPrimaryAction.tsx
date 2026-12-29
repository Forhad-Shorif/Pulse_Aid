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
        className="inline-block h-10 w-full animate-pulse rounded-xl bg-surface-container sm:h-[46px] sm:w-40"
      />
    );
  }

  if (session?.user) {
    return (
      <Link
        href="/donation-requests"
        className="pulse-btn inline-flex w-full items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold sm:w-auto sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
      >
        <Droplet className="size-3.5 sm:size-4" fill="currentColor" aria-hidden="true" />
        Donate Blood
      </Link>
    );
  }

  return (
    <Link
      href="/register"
      className="pulse-btn inline-flex w-full items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold sm:w-auto sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
    >
      <HeartHandshake className="size-3.5 sm:size-4" aria-hidden="true" />
      Join as a Donor
    </Link>
  );
}
