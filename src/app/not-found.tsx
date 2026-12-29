import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

// What: safe 404 screen for unknown or moved routes.
// Why: users need a clear way back without seeing framework internals.
// How: server-rendered card with brand links to home and public requests.
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-lowest p-6 text-center shadow-sm sm:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-info-container text-on-info-container">
          <Compass className="size-7" aria-hidden="true" />
        </span>
        <p className="font-mono text-xs font-semibold tracking-wider text-primary">
          404
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
          The page you are looking for may have moved or no longer exists.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="pulse-btn inline-flex h-10 items-center gap-2 px-5 text-sm font-semibold"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/donation-requests"
            className="inline-flex h-10 items-center rounded-lg border border-outline-variant bg-surface-lowest px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
          >
            Browse Requests
          </Link>
        </div>
      </div>
    </main>
  );
}
