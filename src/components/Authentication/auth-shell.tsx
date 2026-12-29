import Link from "next/link";
import { ArrowLeft, Droplet } from "lucide-react";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  children: React.ReactNode;
  /** Wider card for registration, narrower for login. */
  width?: "login" | "register";
};

// Shared auth chrome: minimal header, centered card slot and footer.
// Login and register pages both use this so branding stays identical.
export function AuthShell({ children, width = "login" }: AuthShellProps) {
  return (
    <div className="flex min-h-svh flex-col justify-between gap-6 p-4 sm:p-6">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Droplet className="size-5" fill="currentColor" aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight text-foreground">
            PulseAid
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main
        className={cn(
          "mx-auto w-full overflow-hidden rounded-2xl border border-outline-variant bg-card shadow-[0_24px_60px_-40px_rgb(39_24_22/45%)] dark:bg-linear-to-br dark:from-surface-lowest dark:to-surface-low dark:shadow-[0_30px_80px_-40px_rgb(0_0_0/75%)]",
          width === "register" ? "max-w-6xl" : "max-w-5xl",
        )}
      >
        {children}
      </main>

      <footer className="text-center">
        <p className="text-xs text-on-surface-variant">
          © 2026 PulseAid Blood Donation Network
        </p>
      </footer>
    </div>
  );
}
