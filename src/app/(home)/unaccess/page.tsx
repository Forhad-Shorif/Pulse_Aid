import { GoBackButton } from "@/components/shared/GoBackButton";
import { ShieldAlert } from "lucide-react";

/**
 * What: Restricted access warning page.
 * Why: Stops unauthorized navigation and sets a firm, professional boundary against misuse.
 * How: Pure Server Component rendering a warning card with a reusable client GoBackButton.
 */
export default function UnaccessPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/50 dark:bg-slate-900">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">
          Access Restricted
        </h1>

        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          You don’t have permission to view this page. Please note that repeated
          attempts to bypass restrictions or access restricted areas may lead to
          strict action against your account.
        </p>

        <GoBackButton />
      </div>
    </main>
  );
}