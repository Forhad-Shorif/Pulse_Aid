import { GoBackButton } from "@/components/shared/GoBackButton";
import { ShieldAlert } from "lucide-react";

/**
 * What: Restricted access warning page.
 * Why: Stops unauthorized navigation and sets a firm, professional boundary against misuse.
 * How: Pure Server Component rendering a warning card with a reusable client GoBackButton.
 */
export default function UnaccessPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-full max-w-md rounded-2xl border border-danger/25 bg-surface-lowest p-6 shadow-sm sm:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </div>

        <h1 className="mb-2 font-heading text-2xl font-bold text-foreground">
          Access Restricted
        </h1>

        <p className="mb-6 text-sm leading-relaxed text-on-surface-variant">
          You don’t have permission to view this page. Please note that repeated
          attempts to bypass restrictions or access restricted areas may lead to
          strict action against your account.
        </p>

        <GoBackButton />
      </div>
    </main>
  );
}