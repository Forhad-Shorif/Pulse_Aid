import { GoBackButton } from "@/components/shared/GoBackButton";
import { Lock } from "lucide-react";

/**
 * What: Unauthorized route warning page.
 * Why: Prevents unauthenticated or under-privileged access with a clear, formal notice.
 * How: Pure Server Component that delegates browser history navigation to GoBackButton.
 */
export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-full max-w-md rounded-2xl border border-warning/30 bg-surface-lowest p-6 shadow-sm sm:p-8 dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-warning/15 text-warning">
          <Lock className="size-7" aria-hidden="true" />
        </div>

        <h1 className="mb-2 font-heading text-2xl font-bold text-foreground">
          Unauthorized Access
        </h1>

        <p className="mb-6 text-sm leading-relaxed text-on-surface-variant">
          This area requires proper authorization. Any intentional misuse or
          unauthorized attempt to access protected resources is monitored and
          may result in account suspension or further action.
        </p>

        <GoBackButton />
      </div>
    </main>
  );
}