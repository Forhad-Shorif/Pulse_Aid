import { GoBackButton } from "@/components/shared/GoBackButton";
import { Lock } from "lucide-react";

/**
 * What: Unauthorized route warning page.
 * Why: Prevents unauthenticated or under-privileged access with a clear, formal notice.
 * How: Pure Server Component that delegates browser history navigation to GoBackButton.
 */
export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-8 shadow-sm dark:border-amber-900/50 dark:bg-slate-900">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
          <Lock className="h-7 w-7" />
        </div>

        <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">
          Unauthorized Access
        </h1>

        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          This area requires proper authorization. Any intentional misuse or
          unauthorized attempt to access protected resources is monitored and
          may result in account suspension or further action.
        </p>

        <GoBackButton />
      </div>
    </main>
  );
}