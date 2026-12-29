"use client";

import { AlertTriangle, House, RefreshCw } from "lucide-react";
import Link from "next/link";

// What: route-level error boundary for unexpected page failures.
// Why: users should get a calm retry path instead of framework error details.
// How: client component shows a fixed safe message and calls Next's reset().
export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-lowest p-6 text-center shadow-sm sm:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
          An unexpected error interrupted this page. Please try again, or return
          to the home page if the problem continues.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => reset()}
            className="pulse-btn inline-flex h-10 items-center gap-2 px-5 text-sm font-semibold"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
          >
            <House className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
